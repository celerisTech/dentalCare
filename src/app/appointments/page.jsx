


// "use client";

// import React, { useCallback, useEffect, useMemo, useState, useTransition } from "react";
// import { format, isBefore } from "date-fns";
// import {
//   CalendarCheck,
//   CalendarPlus,
//   Clock,
//   Loader2,
//   Mail,
//   NotebookPen,
//   Phone,
//   Search,
//   User2,
//   X,
// } from "lucide-react";
// import Link from "next/link";
// import Header from "../components/Header";
// import useAuthStore from "../store/authStore";

// // Constants
// const WORKDAY_START_HOUR = 9;
// const WORKDAY_END_HOUR = 21;
// const WORKDAY_END_MINUTE = 30;
// const SLOT_INTERVAL_MINUTES = 15;

// const STATUS_CLASSES = {
//   scheduled: "bg-blue-50 text-blue-600 border-blue-100",
//   completed: "bg-emerald-50 text-emerald-600 border-emerald-100",
//   cancelled: "bg-rose-50 text-rose-600 border-rose-100",
//   rescheduled: "bg-amber-50 text-amber-600 border-amber-100",
//   no_show: "bg-gray-100 text-gray-600 border-gray-200",
// };

// const TYPE_LABELS = {
//   consultation: "Consultation",
//   follow_up: "Follow up",
//   procedure: "Procedure",
//   emergency: "Emergency",
// };

// const INITIAL_FORM_VALUES = {
//   date: "",
//   time: "",
//   appointmentType: "Consultation",
//   doctorId: "",
//   notes: "",
// };

// // Utility functions
// const parseDate = (value) => {
//   if (!value) return null;
//   if (value instanceof Date) {
//     return isNaN(value.getTime()) ? null : value;
//   }
//   if (typeof value === "string") {
//     const normalized = value.includes(" ") ? value.replace(" ", "T") : value;
//     const date = new Date(normalized);
//     return isNaN(date.getTime()) ? null : date;
//   }
//   return null;
// };

// const formatDateTime = (datetime) => {
//   const date = parseDate(datetime);
//   if (!date) {
//     return datetime || "—";
//   }
//   return format(date, "dd MMM yyyy • hh:mm a");
// };

// const combineDateAndTime = (date, time) => {
//   if (!date || !time) return null;
//   const trimmedTime = time.trim();
//   const normalizedTime = trimmedTime.length === 5 ? `${trimmedTime}:00` : trimmedTime;
//   return `${date}T${normalizedTime}`;
// };

// const toSlotIso = (dateInput) => {
//   const date = parseDate(dateInput);
//   if (!date) return null;
//   return date.toISOString().slice(0, 16);
// };

// const makeSlotKey = (doctorId, dateInput) => {
//   if (!doctorId || !dateInput) return null;

//   const normalize = (value) => {
//     if (!value) return null;

//     if (value instanceof Date) {
//       return format(value, "yyyy-MM-dd'T'HH:mm");
//     }

//     if (typeof value === "string") {
//       const normalized = value.replace(" ", "T");
//       if (normalized.length >= 16) {
//         return normalized.slice(0, 16);
//       }

//       const parsed = parseDate(normalized);
//       if (!parsed) return null;
//       return format(parsed, "yyyy-MM-dd'T'HH:mm");
//     }

//     return null;
//   };

//   const slotKey = normalize(dateInput);
//   if (!slotKey) return null;

//   return `${doctorId}-${slotKey}`;
// };

// const generateTimeSlots = (dateString) => {
//   if (!dateString) return [];

//   try {
//     const slots = [];
//     const start = new Date(
//       `${dateString}T${String(WORKDAY_START_HOUR).padStart(2, "0")}:00:00`
//     );
//     const end = new Date(
//       `${dateString}T${String(WORKDAY_END_HOUR).padStart(2, "0")}:${String(
//         WORKDAY_END_MINUTE
//       ).padStart(2, "0")}:00`
//     );

//     if (isNaN(start.getTime()) || isNaN(end.getTime())) {
//       return [];
//     }

//     let pointer = new Date(start);
//     while (pointer <= end) {
//       slots.push({
//         value: format(pointer, "HH:mm"),
//         label: format(pointer, "hh:mm a"),
//       });
//       pointer = new Date(pointer.getTime() + SLOT_INTERVAL_MINUTES * 60000);
//     }

//     return slots;
//   } catch (error) {
//     console.error("Error generating time slots:", error);
//     return [];
//   }
// };

// const todayIsoDate = () => {
//   return format(new Date(), "yyyy-MM-dd");
// };

// const isSlotBeforeNow = (date, time) => {
//   const combined = combineDateAndTime(date, time);
//   const slotDate = parseDate(combined);
//   if (!slotDate) return false;
//   return isBefore(slotDate, new Date());
// };

// // Main component
// export default function AppointmentsPage() {
//   const { user } = useAuthStore();
//   const [appointments, setAppointments] = useState([]);
//   const [filters, setFilters] = useState({ search: "", status: "" });
//   const [formOpen, setFormOpen] = useState(false);
//   const [formValues, setFormValues] = useState({ ...INITIAL_FORM_VALUES });
//   const [isPending, startTransition] = useTransition();
//   const [loading, setLoading] = useState(false);
//   const [creating, setCreating] = useState(false);
//   const [error, setError] = useState("");
//   const [formError, setFormError] = useState("");
//   const [doctors, setDoctors] = useState([]);
//   const [loadingDoctors, setLoadingDoctors] = useState(false);
//   const [doctorAvailability, setDoctorAvailability] = useState({});
//   const [selectedPatientId, setSelectedPatientId] = useState(null);
//   const [bookedSlots, setBookedSlots] = useState([]);

//   const role = user?.role ?? "patient";
//   const userId = user?.userId ?? null;

//   // Memoized values
//   const timeSlots = useMemo(() => generateTimeSlots(formValues.date), [formValues.date]);

//   const selectedDoctorId = formValues.doctorId ? Number(formValues.doctorId) : null;
//   const selectedDoctor = useMemo(() => 
//     selectedDoctorId
//       ? doctors.find((doctor) => Number(doctor.doctorId) === selectedDoctorId)
//       : null,
//     [doctors, selectedDoctorId]
//   );

//   const slotStatuses = useMemo(() => {
//     const statuses = new Map();
//     if (!formValues.date) {
//       return statuses;
//     }

//     timeSlots.forEach((slot) => {
//       let status = "available";

//       if (isSlotBeforeNow(formValues.date, slot.value)) {
//         status = "past";
//       } else if (selectedDoctorId) {
//         const key = makeSlotKey(selectedDoctorId, combineDateAndTime(formValues.date, slot.value));
//         if (key && doctorAvailability[key]) {
//           status = "booked";
//         }
//       }

//       statuses.set(slot.value, status);
//     });

//     return statuses;
//   }, [doctorAvailability, formValues.date, selectedDoctorId, timeSlots]);

//   const selectedSlotStatus = formValues.time ? slotStatuses.get(formValues.time) : null;
//   const selectedSlotDisabled = selectedSlotStatus ? selectedSlotStatus !== "available" : false;
//   const selectedDoctorBusy = selectedSlotStatus === "booked";

//   const selectedSlotLabel = useMemo(() => {
//     const match = timeSlots.find((slot) => slot.value === formValues.time);
//     return match ? match.label : null;
//   }, [timeSlots, formValues.time]);

//   const selectedDateLabel = useMemo(() => {
//     if (!formValues.date) return null;
//     const date = parseDate(`${formValues.date}T00:00`);
//     return date ? format(date, "EEE, dd MMM yyyy") : formValues.date;
//   }, [formValues.date]);

//   const bookingReady = Boolean(
//     formValues.date && 
//     formValues.time && 
//     selectedDoctorId && 
//     !selectedSlotDisabled
//   );

//   // Data loading functions
//   const loadAppointments = useCallback(async () => {
//     if (!userId) return;

//     try {
//       setLoading(true);
//       setError("");
//       const params = new URLSearchParams();

//       if (role === "patient") {
//         params.append("patientId", userId);
//       } else if (role === "doctor") {
//         params.append("doctorId", userId);
//       }

//       const response = await fetch(`/api/appointments?${params.toString()}`);

//       if (!response.ok) {
//         throw new Error(`Failed to load appointments: ${response.status}`);
//       }

//       const data = await response.json();
//       console.log(data.appointments);
//       setAppointments(data?.appointments ?? []);

//     } catch (err) {
//       setError(err.message || "Unable to fetch appointments");
//     } finally {
//       setLoading(false);
//     }
//   }, [role, userId]);

//   const bookedAppointments = async () => {
//     const res = await fetch('/api/appointments')
//     const data = await res.json()
//     setBookedSlots(data.appointments)
//   }

//   const loadDoctors = useCallback(async () => {
//     if (role !== "patient") return;

//     try {
//       setLoadingDoctors(true);
//       const response = await fetch("/api/doctors");

//       if (!response.ok) {
//         throw new Error(`Failed to load doctors: ${response.status}`);
//       }

//       const data = await response.json();
//       setDoctors(data?.doctors ?? []);
//     } catch (err) {
//       console.error("Error loading doctors:", err);
//       setDoctors([]);
//     } finally {
//       setLoadingDoctors(false);
//     }
//   }, [role]);

//   // Effects
//   useEffect(() => {
//     loadAppointments();
//     loadDoctors();
//     bookedAppointments();
// ;  }, [loadAppointments, loadDoctors]);

//   useEffect(() => {
//     const availabilityMap = {};

//     const registerSlot = (appointment) => {
//       if (!appointment?.doctorId || !appointment?.appointmentStart) {
//         return;
//       }

//       const status = String(appointment.status || "").toLowerCase();
//       if (["cancelled", "no_show"].includes(status)) {
//         return;
//       }

//       const key = makeSlotKey(appointment.doctorId, appointment.appointmentStart);
//       if (key) {
//         availabilityMap[key] = true;
//       }
//     };

//     bookedSlots.forEach(registerSlot);
//     appointments.forEach(registerSlot);

//     setDoctorAvailability(availabilityMap);
//   }, [appointments, bookedSlots]);

//   // Lock body scroll while modal is open to prevent background scroll
//   useEffect(() => {
//     if (!formOpen) return;
//     const prev = document.body.style.overflow;
//     document.body.style.overflow = "hidden";
//     document.body.style.position = "fixed";
//     document.body.style.width = "100%";
//     return () => {
//       document.body.style.overflow = prev;
//       document.body.style.position = "";
//       document.body.style.width = "";
//     };
//   }, [formOpen]);

//   const filteredAppointments = useMemo(() => {
//     const searchTerm = filters.search.toLowerCase().trim();
//     const statusFilter = filters.status.toLowerCase();

//     return appointments.filter((appointment) => {
//       const matchesStatus = statusFilter
//         ? (appointment.status || "").toLowerCase() === statusFilter
//         : true;

//       if (!matchesStatus) return false;

//       const matchesPatient =
//         role === "doctor" && selectedPatientId
//           ? appointment.patientId === selectedPatientId
//           : true;

//       if (!matchesPatient) return false;

//       if (!searchTerm) return true;

//       const searchFields = [
//         appointment.patientName,
//         appointment.patientEmail,
//         appointment.patientPhone,
//         appointment.patientPhone ? appointment.patientPhone.replace(/\D+/g, "") : null,
//         appointment.doctorFirstName,
//         appointment.doctorLastName,
//         appointment.notes,
//       ].filter(Boolean);

//       return searchFields.some((field) => 
//         String(field).toLowerCase().includes(searchTerm)
//       );
//     });
//   }, [appointments, filters, role, selectedPatientId]);

//   const upcoming = useMemo(() => 
//     filteredAppointments.filter(appointment => appointment.status === "scheduled"),
//     [filteredAppointments]
//   );

//   const past = useMemo(() => 
//     filteredAppointments.filter(appointment => appointment.status !== "scheduled"),
//     [filteredAppointments]
//   );

//   const patientsList = useMemo(() => {
//     if (role !== "doctor") return [];
//     const map = new Map();
//     appointments.forEach((a) => {
//       if (!a.patientId) return;
//       if (!map.has(a.patientId)) {
//         map.set(a.patientId, {
//           patientId: a.patientId,
//           name: a.patientName || `Patient ${a.patientId}`,
//           count: 0,
//         });
//       }
//       map.get(a.patientId).count += 1;
//     });
//     return Array.from(map.values()).sort((a, b) => b.count - a.count);
//   }, [appointments, role]);

//   // Event handlers
//   const handleFilterChange = (event) => {
//     const { name, value } = event.target;
//     setFilters((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleFormChange = (event) => {
//     const { name, value } = event.target;
//     setFormError("");

//     setFormValues((prev) => {
//       if (name === "date") {
//         return { ...prev, date: value, time: "" };
//       }
//       return { ...prev, [name]: value };
//     });
//   };

//   const handleOpenForm = () => {
//     setFormError("");
//     setFormValues({
//       ...INITIAL_FORM_VALUES,
//       date: todayIsoDate(),
//     });
//     setFormOpen(true);
//   };

//   const handleCloseForm = () => {
//     setFormOpen(false);
//     setFormError("");
//   };

//   const handleCreateAppointment = async (event) => {
//     event.preventDefault();

//     if (!userId) {
//       setFormError("You need to be signed in to create appointments.");
//       return;
//     }

//     if (!formValues.date || !formValues.time) {
//       setFormError("Select a date and time for your appointment.");
//       return;
//     }

//     if (!selectedDoctorId) {
//       setFormError("Please choose an available doctor.");
//       return;
//     }

//     if (selectedSlotDisabled) {
//       setFormError("Selected doctor is unavailable for this slot.");
//       return;
//     }

//     startTransition(async () => {
//       try {
//         setCreating(true);
//         setError("");
//         setFormError("");

//         const appointmentStart = combineDateAndTime(formValues.date, formValues.time);

//         if (!appointmentStart) {
//           setFormError("Invalid appointment time selected.");
//           return;
//         }

//         const payload = {
//           patientId: userId,
//           doctorId: selectedDoctorId,
//           appointmentStart,
//           appointmentType: formValues.appointmentType,
//           notes: formValues.notes.trim() || null,
//         };

//         console.log(payload);

//         const response = await fetch("/api/appointments", {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify(payload),
//         });

//         const data = await response.json();

//         if (!response.ok) {
//           throw new Error(data?.message || `Failed to create appointment: ${response.status}`);
//         }

//         const slotKey = makeSlotKey(selectedDoctorId, appointmentStart);
//         if (slotKey) {
//           setDoctorAvailability((prev) => ({ ...prev, [slotKey]: true }));
//         }

//         handleCloseForm();
//         setFormValues({ ...INITIAL_FORM_VALUES });

//         await loadAppointments();
//       } catch (err) {
//         const message = err.message || "Unable to create appointment";
//         if (message.toLowerCase().includes("doctor")) {
//           setFormError(message);
//         } else {
//           setError(message);
//         }
//       } finally {
//         setCreating(false);
//       }
//     });
//   };

//   const handleTimeSlotSelect = (slotValue) => {
//     if (slotStatuses.get(slotValue) !== "available") return;
//     handleFormChange({ target: { name: "time", value: slotValue } });
//   };

//   // Render functions
//   const renderAppointmentList = () => {
//     if (loading) {
//       return (
//         <div className="flex items-center justify-center py-12 text-black">
//           <Loader2 className="h-5 w-5 animate-spin" />
//           <span className="ml-2 text-sm">Loading appointments...</span>
//         </div>
//       );
//     }

//     if (filteredAppointments.length === 0) {
//       return (
//         <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-12 text-center text-sm text-black">
//           No appointments found.
//         </div>
//       );
//     }

//     return filteredAppointments.map((appointment) => (
//       <div key={appointment.appointmentId} className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <div className="flex items-center gap-3">
//             <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
//               STATUS_CLASSES[appointment.status] || "bg-slate-100 text-black border-slate-200"
//             }`}>
//               <Clock className="h-3 w-3" />
//               {appointment.status}
//             </span>
//             <span className="text-sm text-black">
//               {formatDateTime(appointment.appointmentStart)}
//             </span>
//           </div>
//           <div className="mt-3 text-sm text-black">
//             <div className="font-semibold text-black">
//             {appointment.patientName ?? "Patient"}
//             </div>
//             <div className="mt-2 flex flex-col gap-1 text-xs text-black sm:flex-row sm:flex-wrap sm:items-center">
//               <span className="inline-flex items-center gap-2">
//                 <User2 className="h-3.5 w-3.5 text-indigo-500" />

//                 {role === "doctor"
//                 ? `${appointment.patientName ?? "Patient"}`
//                 : `${appointment.doctorFirstName ?? "Doctor"} ${appointment.doctorLastName ?? ""}`}
//               </span>
//               {appointment.patientEmail && (
//                 <span className="inline-flex items-center gap-2">
//                   <Mail className="h-3.5 w-3.5 text-indigo-500" />
//                   {appointment.patientEmail}
//                 </span>
//               )}
//               {appointment.patientPhone && (
//                 <span className="inline-flex items-center gap-2">
//                   <Phone className="h-3.5 w-3.5 text-indigo-500" />
//                   {appointment.patientPhone}
//                 </span>
//               )}
//             </div>
//             {appointment.notes && (
//               <p className="mt-1 text-xs text-black">
//                 <NotebookPen className="mr-1 inline h-3 w-3" />
//                 {appointment.notes}
//               </p>
//             )}
//           </div>
//         </div>
//         <Link
//           href={`/appointments/${appointment.appointmentId}`}
//           className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
//         >
//           View details
//         </Link>
//       </div>
//     ));
//   };

//   const renderTimeSlots = () => {
//     if (timeSlots.length === 0) {
//       return (
//         <p className="col-span-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-black">
//           {formValues.date ? "No slots available for this date." : "Choose a date to view time slots."}
//         </p>
//       );
//     }

//     return timeSlots.map((slot) => {
//       const status = slotStatuses.get(slot.value) ?? "available";
//       const isSelected = formValues.time === slot.value;
//       const isBooked = status === "booked";
//       const isPast = status === "past";
//       const isDisabled = status !== "available";

//       const baseClasses = "w-full rounded-xl border px-3 py-2 text-xs font-semibold transition-all focus:outline-none";
//       const stateClasses = isDisabled
//         ? isBooked
//           ? "border-slate-300 bg-slate-200 text-black cursor-not-allowed"
//           : isPast
//           ? "border-slate-200 bg-slate-100 text-black cursor-not-allowed"
//           : "border-slate-200 bg-slate-100 text-black cursor-not-allowed"
//         : isSelected
//         ? "border-slate-300 bg-slate-100 text-black shadow-sm"
//         : "border-emerald-200 bg-emerald-50 text-emerald-600 hover:border-emerald-300 hover:bg-emerald-100";

//       const label = isBooked
//         ? `${slot.label} • Booked`
//         : isPast
//         ? `${slot.label} • Past`
//         : slot.label;

//       return (
//         <button
//           key={slot.value}
//           type="button"
//           onClick={() => handleTimeSlotSelect(slot.value)}
//           disabled={isDisabled}
//           className={`${baseClasses} ${stateClasses}`}
//           title={isBooked ? "Slot already booked" : isPast ? "Slot in the past" : undefined}
//         >
//           {label}
//         </button>
//       );
//     });
//   };

//   return (
//     <div>
//       <div className="min-h-screen bg-slate-50">
//         <div className="mx-auto max-w-6xl px-4 py-12">
//           {/* Header Section */}
//           <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
//             <div>
//               <h1 className="mt-6 text-3xl font-semibold text-black">
//                 Manage your visits
//               </h1>
//               <p className="mt-2 text-sm text-black">
//                 View upcoming sessions, review past treatments, and schedule new appointments.
//               </p>
//             </div>
//               <button
//                 type="button"
//                 onClick={handleOpenForm}
//                 className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:from-blue-400 hover:to-purple-700"
//               >
//                 <CalendarPlus className="h-4 w-4" /> Book new appointment
//               </button>

//           </div>

//           {/* Main Content */}
//           <div className="mt-10 grid gap-6 md:grid-cols-3">
//             {/* Appointments List */}
//             <div className="rounded-3xl border border-slate-100 bg-white/85 p-6 shadow-lg shadow-indigo-100/30 backdrop-blur md:col-span-2">
//               <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
//                 <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-black shadow-inner">
//                   <Search className="h-4 w-4" />
//                   <input
//                     type="search"
//                     name="search"
//                     value={filters.search}
//                     onChange={handleFilterChange}
//                     placeholder="Search by patient, doctor, email, or phone"
//                     className="w-full bg-transparent text-sm text-black focus:outline-none"
//                   />
//                 </div>
//                 <select
//                   name="status"
//                   value={filters.status}
//                   onChange={handleFilterChange}
//                   className="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none md:w-auto"
//                 >
//                   <option value="">All statuses</option>
//                   <option value="scheduled">Scheduled</option>
//                   <option value="completed">Completed</option>
//                   <option value="cancelled">Cancelled</option>
//                   <option value="rescheduled">Rescheduled</option>
//                   <option value="no_show">No show</option>
//                 </select>
//               </div>

//               <div className="mt-6 divide-y divide-slate-100">
//                 {renderAppointmentList()}
//               </div>
//             </div>

//             {/* Sidebar */}
//             <div className="rounded-3xl border border-slate-100 bg-white/85 p-6 shadow-lg shadow-indigo-100/30 backdrop-blur">
//               {role === "doctor" ? (
//                 <>
//                   <h2 className="text-lg font-semibold text-black">Patients</h2>
//                   <p className="mt-2 text-sm text-black">Select a patient to filter appointments.</p>
//                   <div className="mt-4 space-y-2">
//                     {patientsList.length === 0 ? (
//                       <p className="text-sm text-black">No patients found.</p>
//                     ) : (
//                       patientsList.map((p) => (
//                         <button
//                           type="button"
//                           key={p.patientId}
//                           onClick={() => setSelectedPatientId(p.patientId)}
//                           className={`flex w-full items-center justify-between rounded-xl border px-4 py-2 text-sm transition ${
//                             selectedPatientId === p.patientId
//                               ? "border-indigo-300 bg-indigo-50 text-indigo-700"
//                               : "border-slate-200 bg-white text-black hover:bg-slate-50"
//                           }`}
//                         >
//                           <span className="flex items-center gap-2">
//                             <User2 className="h-4 w-4 text-indigo-500" />
//                             {p.name}
//                           </span>
//                           <span className="text-xs text-black">{p.count}</span>
//                         </button>
//                       ))
//                     )}
//                   </div>
//                   {selectedPatientId && (
//                     <button
//                       type="button"
//                       onClick={() => setSelectedPatientId(null)}
//                       className="mt-4 inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-black hover:border-slate-300"
//                     >
//                       Clear patient filter
//                     </button>
//                   )}
//                 </>
//               ) : (
//                 <>
//                   <h2 className="text-lg font-semibold text-black">At a glance</h2>
//                   <p className="mt-2 text-sm text-black">
//                     Track your upcoming visits and follow-ups in real time.
//                   </p>
//                   <div className="mt-6 space-y-5">
//                     <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-5 py-4">
//                       <p className="text-xs font-medium uppercase tracking-widest text-black">Upcoming</p>
//                       <p className="mt-2 text-2xl font-semibold text-black">{upcoming.length}</p>
//                       <p className="mt-1 text-xs text-black">Scheduled sessions</p>
//                     </div>
//                     <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-5 py-4">
//                       <p className="text-xs font-medium uppercase tracking-widest text-black">History</p>
//                       <p className="mt-2 text-2xl font-semibold text-black">{past.length}</p>
//                       <p className="mt-1 text-xs text-black">Completed & other statuses</p>
//                     </div>
//                     <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-5 py-4">
//                       <p className="text-xs font-medium uppercase tracking-widest text-black">Primary contact</p>
//                       <p className="mt-2 text-sm font-medium text-black flex items-center gap-2">
//                         <User2 className="h-4 w-4 text-indigo-500" />
//                         {user?.fullName ?? (role === "doctor" ? "Doctor" : "Patient")}
//                       </p>
//                     </div>
//                   </div>
//                 </>
//               )}
//             </div>
//           </div>

//           {/* Error Display */}
//           {error && (
//             <p className="mt-6 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-600">
//               {error}
//             </p>
//           )}
//         </div>
//       </div>

//       {/* Appointment Form Modal */}
//       {formOpen && (
//         <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur">
//           <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
//             <div className="w-full max-w-lg rounded-3xl border border-slate-100 bg-white p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
//             <div className="flex items-center justify-between">
//               <div>
//                 <h2 className="text-xl font-semibold text-black">Book appointment</h2>
//                 <p className="mt-1 text-sm text-black">
//                   Complete the details below to schedule your visit.
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 onClick={handleCloseForm}
//                 className="text-black transition hover:text-black"
//                 aria-label="Close"
//               >
//                 <X className="h-5 w-5" />
//               </button>
//             </div>

//             <form className="mt-6 space-y-5" onSubmit={handleCreateAppointment}>
//               {/* Date and Time */}
//               <div className="grid gap-4 md:grid-cols-2">
//                 <div>
//                   <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black" htmlFor="date">
//                     Appointment date
//                   </label>
//                   <input
//                     id="date"
//                     name="date"
//                     type="date"
//                     value={formValues.date}
//                     onChange={handleFormChange}
//                     required
//                     min={todayIsoDate()}
//                     className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                   />
//                 </div>


//               </div>

//               {/* Doctor Selection */}
//               <div>
//                 <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black" htmlFor="doctorId">
//                   Preferred doctor
//                 </label>
//                 <select
//                   id="doctorId"
//                   name="doctorId"
//                   value={formValues.doctorId}
//                   onChange={handleFormChange}
//                   required
//                   disabled={loadingDoctors}
//                   className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                 >
//                   <option value="">
//                     {loadingDoctors ? "Loading doctors..." : "Select a doctor"}
//                   </option>
//                   {doctors.map((doctor) => (
//                     <option key={doctor.doctorId} value={doctor.doctorId}>
//                       {doctor.fullName}
//                       {doctor.specialization ? ` • ${doctor.specialization}` : ""}
//                     </option>
//                   ))}
//                 </select>
//                 {selectedDoctor && formValues.time && (
//                   <p className={`mt-2 text-xs ${selectedDoctorBusy ? "text-rose-500" : "text-emerald-600"}`}>
//                     {selectedDoctorBusy
//                       ? "Doctor unavailable. Choose another time or doctor."
//                       : "Doctor available for the selected slot."}
//                   </p>
//                 )}
//               </div>

//               <div>
//                   <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                     Time slot
//                   </label>
//                   <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 max-h-[200px] overflow-y-auto">
//                     {renderTimeSlots()}
//                   </div>
//                   <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-black sm:grid-cols-4">
//                     <div className="flex items-center gap-2">
//                       <span className="inline-flex h-3 w-3 rounded-full border border-emerald-300 bg-emerald-100" aria-hidden />
//                       Available
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <span className="inline-flex h-3 w-3 rounded-full border border-slate-400 bg-slate-400" aria-hidden />
//                       Selected
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <span className="inline-flex h-3 w-3 rounded-full border border-slate-500 bg-slate-500" aria-hidden />
//                       Booked
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <span className="inline-flex h-3 w-3 rounded-full border border-slate-200 bg-slate-200" aria-hidden />
//                       Past
//                     </div>
//                   </div>
//                 </div>

//               {/* Appointment Summary */}
//               <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-4 text-sm text-black">
//                 <h3 className="text-xs font-semibold uppercase tracking-widest text-black">Appointment summary</h3>
//                 <div className="mt-3 space-y-2">
//                   <div className="flex items-center gap-2">
//                     <CalendarCheck className="h-4 w-4 text-indigo-500" />
//                     <span>{selectedDateLabel || "Select a date"}</span>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Clock className="h-4 w-4 text-indigo-500" />
//                     <span>
//                       {selectedSlotLabel
//                         ? selectedSlotLabel
//                         : formValues.date
//                         ? "Choose a time slot"
//                         : "—"}
//                     </span>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <User2 className="h-4 w-4 text-indigo-500" />
//                     <span>{selectedDoctor?.fullName ?? "Select a doctor"}</span>
//                   </div>
//                 </div>
//               </div>

//               {/* Appointment Type */}
//               <div>
//                 <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black" htmlFor="appointmentType">
//                   Appointment type
//                 </label>
//                 <select
//                   id="appointmentType"
//                   name="appointmentType"
//                   value={formValues.appointmentType}
//                   onChange={handleFormChange}
//                   className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                 >
//                   <option value="Consultation">Consultation</option>
//                   <option value="Follow up">Follow up</option>
//                   <option value="Procedure">Procedure</option>
//                   <option value="Emergency">Emergency</option>
//                 </select>
//               </div>

//               {/* Notes */}
//               <div>
//                 <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black" htmlFor="notes">
//                   Notes
//                 </label>
//                 <textarea
//                   id="notes"
//                   name="notes"
//                   value={formValues.notes}
//                   onChange={handleFormChange}
//                   rows={4}
//                   className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                   placeholder="Describe symptoms, preferences, or questions"
//                 />
//               </div>

//               {/* Form Error */}
//               {formError && (
//                 <p className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs text-amber-600">
//                   {formError}
//                 </p>
//               )}

//               {/* Submit Button */}
//               <button
//                 type="submit"
//                 disabled={!bookingReady || creating || isPending}
//                 className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:from-blue-400 hover:to-purple-700 disabled:cursor-not-allowed disabled:opacity-70"
//               >
//                 {creating || isPending ? (
//                   <>
//                     <Loader2 className="h-4 w-4 animate-spin" />
//                     Booking...
//                   </>
//                 ) : bookingReady ? (
//                   <>
//                     <CalendarPlus className="h-4 w-4" />
//                     Confirm appointment
//                   </>
//                 ) : (
//                   <>
//                     <CalendarPlus className="h-4 w-4" />
//                     Complete details to book
//                   </>
//                 )}
//               </button>
//             </form>
//           </div>
//         </div>
//       </div>
//       )}
//     </div>
//   );
// }










"use client";

import React, { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { format, isBefore } from "date-fns";
import { useRouter } from "next/navigation";

import {
  CalendarCheck,
  CalendarPlus,
  AlertCircle ,
  Clock,
  Loader2,
  Mail,
  NotebookPen,
  Phone,
  Search,
  User2,
  User,
  X,
  UserCog,
  History,
  UserPlus,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";
import Link from "next/link";
import Header from "../components/Header";
import useAuthStore from "../store/authStore";
import PatientsPage from "../patients/page"; // import the component


// Constants
const WORKDAY_START_HOUR = 9;
const WORKDAY_END_HOUR = 21;
const WORKDAY_END_MINUTE = 30;
const SLOT_INTERVAL_MINUTES = 15;

// Fixed STATUS_CLASSES with proper capitalized keys matching your data
const STATUS_CLASSES = {
  'Scheduled': "bg-blue-50 text-blue-700 border-blue-200",
  'Completed': "bg-green-50 text-green-700 border-green-200",
  'Cancelled': "bg-red-50 text-red-700 border-red-200",
  'Rescheduled': "bg-yellow-50 text-yellow-700 border-yellow-200",
  'No show': "bg-gray-50 text-gray-700 border-gray-200",
};

const TYPE_LABELS = {
  consultation: "Consultation",
  follow_up: "Follow up",
  procedure: "Procedure",
  emergency: "Emergency",
};

const INITIAL_FORM_VALUES = {
  date: "",
  time: "",
  appointmentType: "Consultation",
  doctorId: "",
  notes: "",
};

// Status priority for sorting (using capitalized status names from your data)
const STATUS_PRIORITY = {
  'Scheduled': 1,
  'Rescheduled': 2,
  'Completed': 3,
  'Cancelled': 4,
  'No show': 5
};

// Utility functions
const parseDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "string") {
    const normalized = value.includes(" ") ? value.replace(" ", "T") : value;
    const date = new Date(normalized);
    return isNaN(date.getTime()) ? null : date;
  }
  return null;
};

const formatDateTime = (datetime) => {
  const date = parseDate(datetime);
  if (!date) {
    return datetime || "—";
  }
  return format(date, "dd MMM yyyy • hh:mm a");
};

const combineDateAndTime = (date, time) => {
  if (!date || !time) return null;
  const trimmedTime = time.trim();
  const normalizedTime = trimmedTime.length === 5 ? `${trimmedTime}:00` : trimmedTime;
  return `${date}T${normalizedTime}`;
};

const toSlotIso = (dateInput) => {
  const date = parseDate(dateInput);
  if (!date) return null;
  return date.toISOString().slice(0, 16);
};

const makeSlotKey = (doctorId, dateInput) => {
  if (!doctorId || !dateInput) return null;

  const normalize = (value) => {
    if (!value) return null;

    if (value instanceof Date) {
      return format(value, "yyyy-MM-dd'T'HH:mm");
    }

    if (typeof value === "string") {
      const normalized = value.replace(" ", "T");
      if (normalized.length >= 16) {
        return normalized.slice(0, 16);
      }

      const parsed = parseDate(normalized);
      if (!parsed) return null;
      return format(parsed, "yyyy-MM-dd'T'HH:mm");
    }

    return null;
  };

  const slotKey = normalize(dateInput);
  if (!slotKey) return null;

  return `${doctorId}-${slotKey}`;
};

const generateTimeSlots = (dateString) => {
  if (!dateString) return [];

  try {
    const slots = [];
    const start = new Date(
      `${dateString}T${String(WORKDAY_START_HOUR).padStart(2, "0")}:00:00`
    );
    const end = new Date(
      `${dateString}T${String(WORKDAY_END_HOUR).padStart(2, "0")}:${String(
        WORKDAY_END_MINUTE
      ).padStart(2, "0")}:00`
    );

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return [];
    }

    let pointer = new Date(start);
    while (pointer <= end) {
      slots.push({
        value: format(pointer, "HH:mm"),
        label: format(pointer, "hh:mm a"),
      });
      pointer = new Date(pointer.getTime() + SLOT_INTERVAL_MINUTES * 60000);
    }

    return slots;
  } catch (error) {
    console.error("Error generating time slots:", error);
    return [];
  }
};

const todayIsoDate = () => {
  return format(new Date(), "yyyy-MM-dd");
};

const isSlotBeforeNow = (date, time) => {
  const combined = combineDateAndTime(date, time);
  const slotDate = parseDate(combined);
  if (!slotDate) return false;
  return isBefore(slotDate, new Date());
};

// Main component
export default function AppointmentsPage() {
  const { user } = useAuthStore();
  const [appointments, setAppointments] = useState([]);
  const [filters, setFilters] = useState({ search: "", status: "" });
  const [formOpen, setFormOpen] = useState(false);
  const [formValues, setFormValues] = useState({ ...INITIAL_FORM_VALUES });
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [doctorAvailability, setDoctorAvailability] = useState({});
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [patientPhone, setPatientPhone] = useState("");
  const [patientOptions, setPatientOptions] = useState([]);
const router = useRouter();

  const role = user?.role ?? "patient";
  const userId = user?.userId ?? null;

  // Memoized values
  const timeSlots = useMemo(() => generateTimeSlots(formValues.date), [formValues.date]);

  // Filter out past time slots
  const availableTimeSlots = useMemo(() => {
    return timeSlots.filter(slot => !isSlotBeforeNow(formValues.date, slot.value));
  }, [timeSlots, formValues.date]);

  const selectedDoctorId = formValues.doctorId ? Number(formValues.doctorId) : null;
  const selectedDoctor = useMemo(() =>
    selectedDoctorId
      ? doctors.find((doctor) => Number(doctor.doctorId) === selectedDoctorId)
      : null,
    [doctors, selectedDoctorId]
  );
  const handlePatientSearch = async (e) => {
    const value = e.target.value;
    setPatientPhone(value);

    if (value.length < 2) {
      setPatientOptions([]);
      return;
    }

    try {
      const res = await fetch(`/api/patients?search=${value}`);
      const data = await res.json();
      setPatientOptions(data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const slotStatuses = useMemo(() => {
    const statuses = new Map();
    if (!formValues.date) {
      return statuses;
    }

    availableTimeSlots.forEach((slot) => {
      let status = "available";

      if (selectedDoctorId) {
        const key = makeSlotKey(selectedDoctorId, combineDateAndTime(formValues.date, slot.value));
        if (key && doctorAvailability[key]) {
          status = "booked";
        }
      }

      statuses.set(slot.value, status);
    });

    return statuses;
  }, [doctorAvailability, formValues.date, selectedDoctorId, availableTimeSlots]);

  const selectedSlotStatus = formValues.time ? slotStatuses.get(formValues.time) : null;
  const selectedSlotDisabled = selectedSlotStatus ? selectedSlotStatus !== "available" : false;
  const selectedDoctorBusy = selectedSlotStatus === "booked";

  const selectedSlotLabel = useMemo(() => {
    const match = availableTimeSlots.find((slot) => slot.value === formValues.time);
    return match ? match.label : null;
  }, [availableTimeSlots, formValues.time]);

  const selectedDateLabel = useMemo(() => {
    if (!formValues.date) return null;
    const date = parseDate(`${formValues.date}T00:00`);
    return date ? format(date, "EEE, dd MMM yyyy") : formValues.date;
  }, [formValues.date]);

  const bookingReady = Boolean(
    formValues.date &&
    formValues.time &&
    selectedDoctorId &&
    !selectedSlotDisabled
  );
  const fetchPatients = async (search) => {
    try {
      const res = await fetch(`/api/patients?search=${encodeURIComponent(search)}`);
      const data = await res.json();
      setPatientOptions(data); // set state with array of {user_id, full_name, phone}
    } catch (err) {
      console.error(err);
    }
  };

  // Data loading functions
  const loadAppointments = useCallback(async () => {
    if (!userId) return;

    try {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();

      if (role === "patient") {
        params.append("patientId", userId);
      } else if (role === "doctor") {
        params.append("doctorId", userId);
      }

      const response = await fetch(`/api/appointments?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`Failed to load appointments: ${response.status}`);
      }

      const data = await response.json();
      console.log("Loaded appointments:", data.appointments);
      setAppointments(data?.appointments ?? []);

    } catch (err) {
      setError(err.message || "Unable to fetch appointments");
    } finally {
      setLoading(false);
    }
  }, [role, userId]);

  const bookedAppointments = async () => {
    const res = await fetch('/api/appointments')
    const data = await res.json()
    setBookedSlots(data.appointments)
  }

  const loadDoctors = useCallback(async () => {

    try {
      setLoadingDoctors(true);
      const response = await fetch("/api/doctors");

      if (!response.ok) {
        throw new Error(`Failed to load doctors: ${response.status}`);
      }

      const data = await response.json();
      setDoctors(data?.doctors ?? []);
    } catch (err) {
      console.error("Error loading doctors:", err);
      setDoctors([]);
    } finally {
      setLoadingDoctors(false);
    }
  }, [role]);

  // Effects
  useEffect(() => {
    loadAppointments();
    loadDoctors();
    bookedAppointments();
  }, [loadAppointments, loadDoctors]);

  useEffect(() => {
    const availabilityMap = {};

    const registerSlot = (appointment) => {
      if (!appointment?.doctorId || !appointment?.appointmentStart) {
        return;
      }

      const status = String(appointment.status || "").toLowerCase();
      if (["cancelled", "no_show"].includes(status)) {
        return;
      }

      const key = makeSlotKey(appointment.doctorId, appointment.appointmentStart);
      if (key) {
        availabilityMap[key] = true;
      }
    };

    bookedSlots.forEach(registerSlot);
    appointments.forEach(registerSlot);

    setDoctorAvailability(availabilityMap);
  }, [appointments, bookedSlots]);

  // Lock body scroll while modal is open to prevent background scroll
  useEffect(() => {
    if (!formOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.width = "100%";
    return () => {
      document.body.style.overflow = prev;
      document.body.style.position = "";
      document.body.style.width = "";
    };
  }, [formOpen]);

  // Sort appointments by status priority and then by date
  const sortedAndFilteredAppointments = useMemo(() => {
    const searchTerm = filters.search.toLowerCase().trim();
    const statusFilter = filters.status.toLowerCase();

    const filtered = appointments.filter((appointment) => {
      const matchesStatus = statusFilter
        ? (appointment.status || "").toLowerCase() === statusFilter
        : true;

      if (!matchesStatus) return false;

      const matchesPatient =
        role === "doctor" && selectedPatientId
          ? appointment.patientId === selectedPatientId
          : true;

      if (!matchesPatient) return false;

      if (!searchTerm) return true;

      const searchFields = [
        appointment.patientName,
        appointment.patientEmail,
        appointment.patientPhone,
        appointment.patientPhone ? appointment.patientPhone.replace(/\D+/g, "") : null,
        appointment.doctorFirstName,
        appointment.doctorLastName,
        appointment.notes,
      ].filter(Boolean);

      return searchFields.some((field) =>
        String(field).toLowerCase().includes(searchTerm)
      );
    });

    // Sort by status priority and then by date (most recent first)
    return filtered.sort((a, b) => {
      const statusA = STATUS_PRIORITY[a.status] || 6;
      const statusB = STATUS_PRIORITY[b.status] || 6;

      // First sort by status priority
      if (statusA !== statusB) {
        return statusA - statusB;
      }

      // Then sort by date (most recent first for same status)
      return new Date(b.appointmentStart) - new Date(a.appointmentStart);
    });
  }, [appointments, filters, role, selectedPatientId]);

  const upcoming = useMemo(() =>
    sortedAndFilteredAppointments.filter(appointment => appointment.status === "Scheduled"),
    [sortedAndFilteredAppointments]
  );

  const past = useMemo(() =>
    sortedAndFilteredAppointments.filter(appointment => appointment.status !== "Scheduled"),
    [sortedAndFilteredAppointments]
  );

  const patientsList = useMemo(() => {
    if (role !== "doctor") return [];
    const map = new Map();
    appointments.forEach((a) => {
      if (!a.patientId) return;
      if (!map.has(a.patientId)) {
        map.set(a.patientId, {
          patientId: a.patientId,
          name: a.patientName || `Patient ${a.patientId}`,
          count: 0,
        });
      }
      map.get(a.patientId).count += 1;
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [appointments, role]);

  // Event handlers
  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setFormError("");

    setFormValues((prev) => {
      if (name === "date") {
        return { ...prev, date: value, time: "" };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleOpenForm = () => {
    setFormError("");
    setFormValues({
      ...INITIAL_FORM_VALUES,
      date: todayIsoDate(),
    });
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setFormError("");
  };

//   const handleCreateAppointment = async (event) => {
//     event.preventDefault();

//     if (!userId) {
//       setFormError("You need to be signed in to create appointments.");
//       return;
//     }

//     if (!formValues.date || !formValues.time) {
//       setFormError("Select a date and time for your appointment.");
//       return;
//     }

//     if (!selectedDoctorId) {
//       setFormError("Please choose an available doctor.");
//       return;
//     }

//     if (selectedSlotDisabled) {
//       setFormError("Selected doctor is unavailable for this slot.");
//       return;
//     }

//     startTransition(async () => {
//       try {
//         setCreating(true);
//         setError("");
//         setFormError("");

//         const appointmentStart = combineDateAndTime(formValues.date, formValues.time);

//         if (!appointmentStart) {
//           setFormError("Invalid appointment time selected.");
//           return;
//         }

//         // const payload = {
//         //   patientId: userId,
//         //   doctorId: selectedDoctorId,
//         //   appointmentStart,
//         //   appointmentType: formValues.appointmentType,
//         //   notes: formValues.notes.trim() || null,
//         // };
//         // const payload = {
//         //   patientId:
//         //     role === "admin" && selectedPatientId
//         //       ? selectedPatientId // use the patient chosen by admin
//         //       : userId,           // fallback for doctor or patient
//         //   doctorId: selectedDoctorId,
//         //   appointmentStart,
//         //   appointmentType: formValues.appointmentType,
//         //   notes: formValues.notes.trim() || null,
//         // };

// // const payload = {
// //   patient_id: role === "admin" && selectedPatientId ? selectedPatientId : userId,
// //   doctor_id: selectedDoctorId,
// //   appointment_id: appointmentId,
// //   appointmentStart,
// //   appointmentType: formValues.appointmentType,
// //   notes: formValues.notes.trim() || null,
// // };
// const payload = {
//   patientId: role === "admin" && selectedPatientId ? selectedPatientId : userId,
//   doctorId: selectedDoctorId,
//   appointmentStart,
//   appointmentType: formValues.appointmentType.toLowerCase(), // API expects lowercase
//   notes: formValues.notes.trim() || null,
// };

//         console.log(payload);

//         const response = await fetch("/api/appointments", {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify(payload),
//         });

//         const data = await response.json();

//         if (!response.ok) {
//           throw new Error(data?.message || `Failed to create appointment: ${response.status}`);
//         }

//         const slotKey = makeSlotKey(selectedDoctorId, appointmentStart);
//         if (slotKey) {
//           setDoctorAvailability((prev) => ({ ...prev, [slotKey]: true }));
//         }

//         handleCloseForm();
//         setFormValues({ ...INITIAL_FORM_VALUES });

//         await loadAppointments();
//       } catch (err) {
//         const message = err.message || "Unable to create appointment";
//         if (message.toLowerCase().includes("doctor")) {
//           setFormError(message);
//         } else {
//           setError(message);
//         }
//       } finally {
//         setCreating(false);
//       }
//     });
//   };
const handleCreateAppointment = async (event) => {
  event.preventDefault();

  if (!userId) {
    setFormError("You need to be signed in to create appointments.");
    return;
  }

  if (!formValues.date || !formValues.time) {
    setFormError("Select a date and time for your appointment.");
    return;
  }

  if (!selectedDoctorId) {
    setFormError("Please choose an available doctor.");
    return;
  }

  if (selectedSlotDisabled) {
    setFormError("Selected doctor is unavailable for this slot.");
    return;
  }

  // For admin role, ensure a patient is selected
  if (role === "admin" && !selectedPatientId) {
    setFormError("Please select a patient for the appointment.");
    return;
  }

  startTransition(async () => {
    try {
      setCreating(true);
      setError("");
      setFormError("");

      const appointmentStart = combineDateAndTime(formValues.date, formValues.time);

      if (!appointmentStart) {
        setFormError("Invalid appointment time selected.");
        return;
      }

      // ✅ Corrected payload structure
      const payload = {
        patientId: role === "admin" && selectedPatientId ? selectedPatientId : userId,
        doctorId: selectedDoctorId,
        appointmentStart,
        appointmentType: formValues.appointmentType.toLowerCase(), // Match API expectation
        notes: formValues.notes.trim() || null,
      };

      console.log("Sending payload:", payload);

      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || `Failed to create appointment: ${response.status}`);
      }

      console.log("Appointment created successfully:", data);

      // Update local state
      const slotKey = makeSlotKey(selectedDoctorId, appointmentStart);
      if (slotKey) {
        setDoctorAvailability((prev) => ({ ...prev, [slotKey]: true }));
      }

      // Reset form and close
      handleCloseForm();
      setFormValues({ ...INITIAL_FORM_VALUES });
      setSelectedPatientId(null); // Reset patient selection
      setPatientPhone(""); // Reset patient phone

      // Reload appointments
      await loadAppointments();
      
    } catch (err) {
      console.error("Appointment creation error:", err);
      const message = err.message || "Unable to create appointment";
      setFormError(message);
    } finally {
      setCreating(false);
    }
  });
};
  const handleTimeSlotSelect = (slotValue) => {
    if (slotStatuses.get(slotValue) !== "available") return;
    handleFormChange({ target: { name: "time", value: slotValue } });
  };

  // Render functions
  const renderAppointmentList = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-12 text-black">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="ml-2 text-sm">Loading appointments...</span>
        </div>
      );
    }

    if (sortedAndFilteredAppointments.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-12 text-center text-sm text-black">
          No appointments found.
        </div>
      );
    }

    return sortedAndFilteredAppointments.map((appointment) => {
      // Debug log to check the status value
      console.log("Appointment status:", appointment.status, "Class:", STATUS_CLASSES[appointment.status]);

      return (
        <div
          key={appointment.appointmentId}
          className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${STATUS_CLASSES[appointment.status] || "bg-slate-100 text-black border-slate-200"
                  }`}
              >
                <Clock className="h-3 w-3" />
                {appointment.status}
              </span>
              <span className="text-sm text-black">
                {formatDateTime(appointment.appointmentStart)}
              </span>
            </div>
            {/* <div className="mt-3 text-sm text-black">
              <div className="font-semibold text-black">
                {appointment.patientName ?? "Patient"}
              </div>
              <div className="mt-2 flex flex-col gap-1 text-xs text-black sm:flex-row sm:flex-wrap sm:items-center">
                <span className="inline-flex items-center gap-2">
                  <User2 className="h-3.5 w-3.5 text-indigo-500" />
                  {role === "doctor"
                    ? `${appointment.patientName ?? "Patient"}`
                    : `${appointment.doctorFirstName ?? "Doctor"} ${appointment.doctorLastName ?? ""}`}
                </span>
                {appointment.patientEmail && (
                  <span className="inline-flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-indigo-500" />
                    {appointment.patientEmail}
                  </span>
                )}
                {appointment.patientPhone && (
                  <span className="inline-flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-indigo-500" />
                    {appointment.patientPhone}
                  </span>
                )}
              </div>
              {appointment.notes && (
                <p className="mt-2 text-xs text-black">
                  <NotebookPen className="mr-1 inline h-3 w-3" />
                  {appointment.notes}
                </p>
              )}
            </div> */}
            <div className="mt-3 text-sm text-black">
              <div className="font-semibold text-black">
                {appointment.patientName ?? "Patient"}
              </div>
              <div className="mt-2 flex flex-col gap-1 text-xs text-black sm:flex-row sm:flex-wrap sm:items-center">
                <span className="inline-flex items-center gap-2">
                  <User2 className="h-3.5 w-3.5 text-black" />
                  {role === "doctor"
                    ? `${appointment.patientName ?? "Patient"}`
                    : `${appointment.doctorFirstName ?? "Doctor"} ${appointment.doctorLastName ?? ""}`}
                </span>

                {appointment.patientEmail && (
                  <span className="inline-flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-indigo-500" />
                    <a
                      href={`mailto:${appointment.patientEmail}`}
                      className="hover:underline text-indigo-500"
                    >
                      {appointment.patientEmail}
                    </a>
                  </span>
                )}

                {appointment.patientPhone && (
                  <span className="inline-flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-indigo-500" />
                    <a
                      href={`tel:${appointment.patientPhone}`}
                      className="hover:underline text-indigo-500"
                    >
                      {appointment.patientPhone}
                    </a>
                  </span>
                )}
              </div>

              {appointment.notes && (
                <p className="mt-2 text-xs text-indigo-500 flex items-center gap-1">
                  <NotebookPen className="h-3 w-3" />
                  {appointment.notes}
                </p>
              )}
            </div>

          </div>
          <Link
            href={`/appointments/${appointment.appointmentId}`}
            className="inline-flex items-center gap-2 self-start rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-600 transition-all hover:bg-indigo-100 hover:text-indigo-700 sm:self-center"
          >
            View details
          </Link>
        </div>
      );
    });
  };

  const renderTimeSlots = () => {
    if (availableTimeSlots.length === 0) {
      return (
        <p className="col-span-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-black">
          {formValues.date ? "No available slots for this date." : "Choose a date to view time slots."}
        </p>
      );
    }

    return availableTimeSlots.map((slot) => {
      const status = slotStatuses.get(slot.value) ?? "available";
      const isSelected = formValues.time === slot.value;
      const isBooked = status === "booked";
      const isDisabled = status !== "available";

      const baseClasses = "w-full rounded-xl border px-3 py-2 text-xs font-semibold transition-all focus:outline-none";
      const stateClasses = isDisabled
        ? isBooked
          ? "border-slate-300 bg-slate-200 text-black cursor-not-allowed"
          : "border-slate-200 bg-slate-100 text-black cursor-not-allowed"
        : isSelected
          ? "border-slate-300 bg-slate-100 text-black shadow-sm"
          : "border-emerald-200 bg-emerald-50 text-emerald-600 hover:border-emerald-300 hover:bg-emerald-100";

      const label = isBooked
        ? `${slot.label} • Booked`
        : slot.label;

      return (
        <button
          key={slot.value}
          type="button"
          onClick={() => handleTimeSlotSelect(slot.value)}
          disabled={isDisabled}
          className={`${baseClasses} ${stateClasses}`}
          title={isBooked ? "Slot already booked" : undefined}
        >
          {label}
        </button>
      );
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
  <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
    {/* Header Section */}
    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-black sm:text-4xl">
          Manage your visits
        </h1>
        <p className="max-w-xl text-base text-black">
          View upcoming sessions, review past treatments, and schedule new appointments with our premium healthcare platform.
        </p>
      </div>
      <button
        type="button"
        onClick={handleOpenForm}
        className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-4 text-base font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:from-blue-500 hover:to-indigo-600 hover:shadow-xl hover:shadow-blue-500/30 active:scale-[0.98]"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100"></div>
        <CalendarPlus className="h-5 w-5" />
        <span>Book new appointment</span>
      </button>
    </div>

    {/* Main Content */}
    <div className="mt-10 grid gap-8 lg:grid-cols-3">
      {/* Appointments List */}
      <div className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-xl shadow-blue-100/20 backdrop-blur-sm lg:col-span-2">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-4 w-4 text-black" />
            </div>
            <input
              type="search"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by patient, doctor, email, or phone"
              className="w-full rounded-2xl border border-slate-200 bg-white/70 py-3 pl-10 pr-4 text-sm text-black shadow-inner backdrop-blur-sm transition-all duration-200 placeholder:text-black focus:border-blue-300 focus:bg-white focus:shadow-md focus:outline-none"
            />
          </div>
          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            className="w-full rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-black shadow-inner backdrop-blur-sm transition-all duration-200 focus:border-blue-300 focus:bg-white focus:shadow-md focus:outline-none md:w-auto"
          >
            <option value="">All statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Rescheduled">Rescheduled</option>
            <option value="No show">No show</option>
          </select>
        </div>

        <div className="mt-6 space-y-4">
          {renderAppointmentList()}
        </div>
      </div>

      {/* Sidebar */}
      {/* <div className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-xl shadow-blue-100/20 backdrop-blur-sm">
        {role === "doctor" ? (
          <>
            <h2 className="text-xl font-semibold text-black">Patients</h2>
            <p className="mt-2 text-sm text-black">Select a patient to filter appointments.</p>
            <div className="mt-6 space-y-3">
              {patientsList.length === 0 ? (
                <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 text-center">
                  <p className="text-sm text-black">No patients found.</p>
                </div>
              ) : (
                patientsList.map((p) => (
                  <button
                    type="button"
                    key={p.patientId}
                    onClick={() => setSelectedPatientId(p.patientId)}
                    className={`group flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm transition-all duration-200 ${selectedPatientId === p.patientId
                      ? "border-blue-300 bg-blue-50 text-blue-700 shadow-sm"
                      : "border-slate-200 bg-white text-black hover:border-blue-200 hover:bg-blue-50/50"
                      }`}
                  >
                    <span className="flex items-center gap-2">
                      <User2 className="h-4 w-4 text-blue-500" />
                      {p.name}
                    </span>
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${selectedPatientId === p.patientId
                      ? "bg-blue-100 text-blue-700"
                      : "bg-slate-100 text-black"
                      }`}>
                      {p.count}
                    </span>
                  </button>
                ))
              )}
            </div>
            {selectedPatientId && (
              <button
                type="button"
                onClick={() => setSelectedPatientId(null)}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-black transition-all hover:border-slate-300 hover:bg-slate-50"
              >
                <X className="h-3 w-3" />
                Clear patient filter
              </button>
            )}
          </>
        ) : (
          <>
            <h2 className="text-xl font-semibold text-black">At a glance</h2>
            <p className="mt-2 text-sm text-black">
              Track your upcoming visits and follow-ups in real time.
            </p>
            <div className="mt-6 space-y-5">
              <div className="rounded-2xl border border-white bg-gradient-to-br from-blue-50 to-indigo-50/30 p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <CalendarCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-widest text-black">Upcoming</p>
                    <p className="mt-1 text-2xl font-bold text-black">{upcoming.length}</p>
                    <p className="text-xs text-black">Scheduled sessions</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-white bg-gradient-to-br from-slate-50 to-slate-50/50 p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-black">
                    <History className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-widest text-black">History</p>
                    <p className="mt-1 text-2xl font-bold text-black">{past.length}</p>
                    <p className="text-xs text-black">Completed & other statuses</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-white bg-gradient-to-br from-indigo-50 to-purple-50/30 p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                    <User2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-widest text-black">Primary contact</p>
                    <p className="mt-1 text-sm font-medium text-black">
                      {user?.fullName ?? (role === "doctor" ? "Doctor" : "Patient")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div> */}
    </div>

    {/* Error Display */}
    {error && (
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4">
        <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-rose-500" />
        <p className="text-sm text-rose-700">{error}</p>
      </div>
    )}
  </div>

  {/* Appointment Form Modal */}
  {formOpen && (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
        {/* Backdrop */}
        <div 
          className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm transition-opacity"
          onClick={handleCloseForm}
        ></div>
        
        {/* Modal Content */}
        <div className="relative w-full max-w-2xl rounded-3xl border border-white/20 bg-white/95 p-8 shadow-2xl shadow-slate-900/20 backdrop-blur max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-black">Book appointment</h2>
              <p className="mt-1 text-base text-black">
                Complete the details below to schedule your visit.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCloseForm}
              className="flex h-10 w-10 items-center justify-center rounded-full text-black transition-all hover:bg-slate-100 hover:text-black"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Conditionally render Add Patient page */}
          {showAddPatient && (
            <div className="mt-6">
              <button
                onClick={() => setShowAddPatient(false)}
                className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-black transition-all hover:border-slate-300 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to appointment form
              </button>
              <PatientsPage />
            </div>
          )}

          {!showAddPatient && (
            <form className="mt-6 space-y-6" onSubmit={handleCreateAppointment}>
              {/* Date and Time with Add Patient Button */}
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-black" htmlFor="date">
                    Appointment date
                  </label>
                  <input
                    id="date"
                    name="date"
                    type="date"
                    value={formValues.date}
                    onChange={handleFormChange}
                    required
                    min={todayIsoDate()}
                    className="w-full rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-black shadow-inner backdrop-blur-sm transition-all duration-200 focus:border-blue-300 focus:bg-white focus:shadow-md focus:outline-none"
                  />
                </div>
               
              </div>
{role === "admin" && (
  <div className="space-y-2">
    <label className="flex items-center gap-2 text-sm font-medium text-black">
      <User className="h-4 w-4 text-black" />
      Choose Patient
    </label>

    {/* Flex container for input + buttons */}
    <div className="flex gap-2 items-end">
      {/* Patient search input */}
      <input
        type="text"
        value={patientPhone}
        onChange={handlePatientSearch}
        placeholder="Type phone number..."
        className="flex-1 rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-black shadow-inner backdrop-blur-sm transition-all duration-200 placeholder:text-black focus:border-blue-300 focus:bg-white focus:shadow-md focus:outline-none"
      />

      {/* Add new patient button */}
      {/* <button
        type="button"
        onClick={() => setShowAddPatient(true)}
        className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 transition-all hover:border-emerald-300 hover:bg-emerald-100"
      >
        <UserPlus className="h-4 w-4" />
        Add New Patient
      </button> */}

      {/* Edit patient details button */}
      <button
        type="button"
        onClick={() => router.push("/edit")} // ✅ navigate to src/app/edit/page.jsx
        className="inline-flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700 transition-all hover:border-amber-300 hover:bg-amber-100"
      >
        <UserCog className="h-4 w-4" /> {/* optional icon */}
        Edit Patient
      </button>
    </div>

    {/* Patient options dropdown */}
    {patientOptions.length > 0 && (
      <ul className="mt-2 max-h-40 overflow-auto rounded-2xl border border-slate-200 bg-white shadow-lg">
        {patientOptions.map((p, index) => (
          <li
            key={p.user_id ?? index}
            onClick={() => {
              setSelectedPatientId(p.user_id);
              setPatientPhone(`${p.phone ?? ""} - ${p.full_name ?? ""}`);
              setPatientOptions([]);
            }}
            className="cursor-pointer text-black px-4 py-3 text-sm transition-all hover:bg-blue-50"
          >
            {p.phone ?? "N/A"} - {p.full_name ?? "Unknown"}
          </li>
        ))}
      </ul>
    )}
  </div>
)}

              {/* Doctor Selection */}
              <div>
                <label className="mb-2 block text-sm font-medium text-black" htmlFor="doctorId">
                  Preferred doctor
                </label>
                <select
                  id="doctorId"
                  name="doctorId"
                  value={formValues.doctorId}
                  onChange={handleFormChange}
                  required
                  disabled={loadingDoctors}
                  className="w-full rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-black shadow-inner backdrop-blur-sm transition-all duration-200 focus:border-blue-300 focus:bg-white focus:shadow-md focus:outline-none"
                >
                  <option value="">
                    {loadingDoctors ? "Loading doctors..." : "Select a doctor"}
                  </option>
                  {doctors.map((doctor) => (
                    <option key={doctor.doctorId} value={doctor.doctorId}>
                      {doctor.fullName}
                      {doctor.specialization ? ` • ${doctor.specialization}` : ""}
                    </option>
                  ))}
                </select>
                {selectedDoctor && formValues.time && (
                  <p className={`mt-2 flex items-center gap-2 text-xs ${selectedDoctorBusy ? "text-rose-500" : "text-emerald-600"}`}>
                    {selectedDoctorBusy ? (
                      <>
                        <AlertCircle className="h-4 w-4" />
                        Doctor unavailable. Choose another time or doctor.
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4" />
                        Doctor available for the selected slot.
                      </>
                    )}
                  </p>
                )}
              </div>

              {/* Time Slots */}
              <div>
                <label className="mb-2 block text-sm font-medium text-black">
                  Time slot
                </label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 max-h-[200px] overflow-y-auto p-1">
                  {renderTimeSlots()}
                </div>
                <div className="mt-4 grid grid-cols-1 gap-2 text-xs text-black sm:grid-cols-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-3 w-3 rounded-full border border-emerald-300 bg-emerald-100" aria-hidden />
                    Available
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-3 w-3 rounded-full border border-blue-500 bg-blue-500" aria-hidden />
                    Selected
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-3 w-3 rounded-full border border-slate-400 bg-slate-400" aria-hidden />
                    Booked
                  </div>
                </div>
              </div>

              {/* Patient Selection (Admin Only) */}
           

              {/* Appointment Summary */}
              <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50/30 p-5">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-blue-600">Appointment summary</h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <CalendarCheck className="h-5 w-5 text-blue-500" />
                    <span className="text-sm text-black">{selectedDateLabel || "Select a date"}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-blue-500" />
                    <span className="text-sm text-black">
                      {selectedSlotLabel
                        ? selectedSlotLabel
                        : formValues.date
                          ? "Choose a time slot"
                          : "—"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <User2 className="h-5 w-5 text-blue-500" />
                    <span className="text-sm text-black">{selectedDoctor?.fullName ?? "Select a doctor"}</span>
                  </div>
                </div>
              </div>

              {/* Appointment Type */}
              <div>
                <label className="mb-2 block text-sm font-medium text-black" htmlFor="appointmentType">
                  Appointment type
                </label>
                <select
                  id="appointmentType"
                  name="appointmentType"
                  value={formValues.appointmentType}
                  onChange={handleFormChange}
                  className="w-full rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-black shadow-inner backdrop-blur-sm transition-all duration-200 focus:border-blue-300 focus:bg-white focus:shadow-md focus:outline-none"
                >
                  <option value="Consultation">Consultation</option>
                  <option value="Follow up">Follow up</option>
                  <option value="Procedure">Procedure</option>
                  <option value="Emergency">Emergency</option>
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="mb-2 block text-sm font-medium text-black" htmlFor="notes">
                  Notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formValues.notes}
                  onChange={handleFormChange}
                  rows={4}
                  className="w-full rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-black shadow-inner backdrop-blur-sm transition-all duration-200 focus:border-blue-300 focus:bg-white focus:shadow-md focus:outline-none"
                  placeholder="Describe symptoms, preferences, or questions"
                />
              </div>

              {/* Form Error */}
              {formError && (
                <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
                  <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-500" />
                  <p className="text-sm text-amber-700">{formError}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!bookingReady || creating || isPending}
                className="group relative inline-flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-4 text-base font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:from-blue-500 hover:to-indigo-600 hover:shadow-xl hover:shadow-blue-500/30 disabled:cursor-not-allowed disabled:opacity-70"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100"></div>
                {creating || isPending ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Booking...
                  </>
                ) : bookingReady ? (
                  <>
                    <CalendarPlus className="h-5 w-5" />
                    Confirm appointment
                  </>
                ) : (
                  <>
                    <CalendarPlus className="h-5 w-5" />
                    Complete details to book
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )}
</div>
  );
}
