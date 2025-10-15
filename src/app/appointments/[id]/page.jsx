

// "use client";

// import React, { useEffect, useState } from "react";
// import Link from "next/link";
// import { useParams } from "next/navigation";
// import {
//   CalendarCheck,
//   Clock,
//   NotebookPen,
//   User2,
//   ArrowLeft,
//   Plus,
//   Trash2,
//   Upload,
// } from "lucide-react";
// import { format } from "date-fns";
// import Header from "../../components/Header";
// import useAuthStore from "../../store/authStore";

// const STATUS_CLASSES = {
//   scheduled: "bg-blue-50 text-blue-600 border-blue-100",
//   completed: "bg-emerald-50 text-emerald-600 border-emerald-100",
//   cancelled: "bg-rose-50 text-rose-600 border-rose-100",
//   rescheduled: "bg-amber-50 text-amber-600 border-amber-100",
//   no_show: "bg-gray-100 text-gray-600 border-gray-200",
//   issued: "bg-violet-50 text-violet-600 border-violet-100",
// };

// function parseDate(value) {
//   if (!value) return null;
//   const normalized =
//     typeof value === "string" ? value.replace(" ", "T") : value;
//   const d = new Date(normalized);
//   return Number.isNaN(d.getTime()) ? null : d;
// }

// function formatDateTime(value) {
//   const d = parseDate(value);
//   if (!d) return value || "—";
//   return format(d, "dd MMM yyyy • hh:mm a");
// }

// export default function AppointmentDetailsPage() {
//   const params = useParams();
//   const id = params?.id;

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [appointment, setAppointment] = useState(null);
//   const [history, setHistory] = useState([]);
//   const { user } = useAuthStore();
//   const [prescriptions, setPrescriptions] = useState([]);
//   const [loadingPresc, setLoadingPresc] = useState(false);

//   // Create prescription form state
//   const [creating, setCreating] = useState(false);
//   const [formError, setFormError] = useState("");
//   const [formSuccess, setFormSuccess] = useState("");
//   const [files, setFiles] = useState([]);
//   const [activeTab, setActiveTab] = useState("Details");
//   const [prescForm, setPrescForm] = useState({
//     diagnosis: "",
//     patientSummary: "",
//     advice: "",
//     followUpDate: "",
//     appointmentStatus: "completed",
//     items: [
//       {
//         medicineName: "",
//         brandName: "",
//         form: "tablet",
//         strength: "",
//         dosageAmount: "",
//         dosageUnit: "mg",
//         frequency: "",
//         route: "oral",
//         durationValue: "",
//         durationUnit: "days",
//         quantity: "",
//         refills: "0",
//         startDate: "",
//         endDate: "",
//         instructions: "",
//         isGeneric: true,
//       },
//     ],
//   });

//   useEffect(() => {
//     let mounted = true;
//     async function load() {
//       try {
//         setLoading(true);
//         setError("");
//         const res = await fetch(`/api/appointments/${id}`);
//         if (!res.ok) {
//           throw new Error(`Failed to load appointment: ${res.status}`);
//         }
//         const data = await res.json();
//         if (!mounted) return;
//         setAppointment(data?.appointment ?? null);
//         setHistory(data?.history ?? []);
//       } catch (err) {
//         if (!mounted) return;
//         setError(err.message || "Unable to load appointment");
//       } finally {
//         if (!mounted) return;
//         setLoading(false);
//       }
//     }
//     if (id) load();
//     return () => {
//       mounted = false;
//     };
//   }, [id]);

//   // Load patient prescriptions history when appointment is available
//   useEffect(() => {
//     let mounted = true;
//     async function loadPrescriptions() {
//       try {
//         if (!appointment?.patientId) return;
//         setLoadingPresc(true);
//         const res = await fetch(
//           `/api/prescriptions?patientId=${appointment.patientId}`
//         );
//         if (!res.ok)
//           throw new Error(`Failed to load prescriptions: ${res.status}`);
//         const data = await res.json();
//         if (!mounted) return;
//         setPrescriptions(
//           Array.isArray(data?.prescriptions) ? data.prescriptions : []
//         );
//       } catch (e) {
//         if (!mounted) return;
//         // Non-fatal; show empty state
//         setPrescriptions([]);
//       } finally {
//         if (!mounted) return;
//         setLoadingPresc(false);
//       }
//     }
//     loadPrescriptions();
//     return () => {
//       mounted = false;
//     };
//   }, [appointment?.patientId]);

//   // Handlers for prescription form
//   const handleHeaderChange = (e) => {
//     const { name, value } = e.target;
//     setFormError("");
//     setPrescForm((prev) => ({ ...prev, [name]: value }));
//   };

//   const addItem = () => {
//     setPrescForm((prev) => ({
//       ...prev,
//       items: [
//         ...prev.items,
//         {
//           medicineName: "",
//           brandName: "",
//           form: "tablet",
//           strength: "",
//           dosageAmount: "",
//           dosageUnit: "mg",
//           frequency: "",
//           route: "oral",
//           durationValue: "",
//           durationUnit: "days",
//           quantity: "",
//           refills: "0",
//           startDate: "",
//           endDate: "",
//           instructions: "",
//           isGeneric: true,
//         },
//       ],
//     }));
//   };

//   const removeItem = (index) => {
//     setPrescForm((prev) => ({
//       ...prev,
//       items: prev.items.filter((_, i) => i !== index),
//     }));
//   };

//   const updateItemField = (index, name, value) => {
//     setPrescForm((prev) => ({
//       ...prev,
//       items: prev.items.map((it, i) =>
//         i === index ? { ...it, [name]: value } : it
//       ),
//     }));
//   };

//   const handleFilesChange = (e) => {
//     const fl = Array.from(e.target.files || []);
//     setFiles(fl);
//   };

//   const handleCreatePrescription = async (e) => {
//     e.preventDefault();
//     try {
//       setCreating(true);
//       setFormSuccess("");
//       setFormError("");

//       if (!appointment) throw new Error("Missing appointment context");
//       if (appointment.status !== "Scheduled") {
//         throw new Error(
//           "Prescription can only be created for scheduled appointments"
//         );
//       }

//       const items = (prescForm.items || [])
//         .filter((it) => it.medicineName?.trim() && it.frequency?.trim())
//         .map((it) => ({
//           ...it,
//           dosageAmount: it.dosageAmount ? Number(it.dosageAmount) : null,
//           durationValue: it.durationValue ? Number(it.durationValue) : null,
//           quantity: it.quantity ? Number(it.quantity) : null,
//           refills: it.refills ? Number(it.refills) : 0,
//         }));


//       const payload = {
//         patientId: appointment.patientId,
//         doctorId: appointment.doctorId,
//         appointmentId: appointment.appointmentId,
//         diagnosis: prescForm.diagnosis?.trim() || null,
//         patientSummary: prescForm.patientSummary?.trim() || null,
//         advice: prescForm.advice?.trim() || null,
//         followUpDate: prescForm.followUpDate || null,
//         status: "issued",
//         appointmentStatus: prescForm.appointmentStatus || "Completed",
//         items,
//       };

//       const res = await fetch("/api/prescriptions", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       const data = await res.json();
//       if (!res.ok)
//         throw new Error(
//           data?.message || `Failed to create prescription: ${res.status}`
//         );

//       const prescriptionId = data.prescriptionId;

//       if (files.length > 0 && prescriptionId) {
//         const form = new FormData();
//         form.append("prescriptionId", String(prescriptionId));
//         files.forEach((f) => form.append("files", f));
//         const up = await fetch("/api/uploads/prescriptions", {
//           method: "POST",
//           body: form,
//         });
//         if (!up.ok) {
//           // Do not block success on upload failure; show info
//           console.warn("Upload failed", await up.text());
//         }
//       }

//       setFormSuccess("Prescription created successfully.");
//       setPrescForm((prev) => ({
//         ...prev,
//         items: prev.items.slice(0, 1).map(() => ({
//           medicineName: "",
//           brandName: "",
//           form: "tablet",
//           strength: "",
//           dosageAmount: "",
//           dosageUnit: "mg",
//           frequency: "",
//           route: "oral",
//           durationValue: "",
//           durationUnit: "days",
//           quantity: "",
//           refills: "0",
//           startDate: "",
//           endDate: "",
//           instructions: "",
//           isGeneric: true,
//         })),
//         diagnosis: "",
//         patientSummary: "",
//         advice: "",
//         followUpDate: "",
//         appointmentStatus: "Completed",
//       }));
//       setFiles([]);
//       // Update local appointment status to selected value (API also updates DB)
//       setAppointment((prev) => (prev ? { ...prev, status: prescForm.appointmentStatus || "Completed" } : prev));

//       // Refresh prescriptions and switch to history tab
//       try {
//         const prescRes = await fetch(
//           `/api/prescriptions?patientId=${appointment.patientId}`
//         );
//         if (prescRes.ok) {
//           const prescData = await prescRes.json();
//           setPrescriptions(
//             Array.isArray(prescData?.prescriptions)
//               ? prescData.prescriptions
//               : []
//           );
//         }
//       } catch {}
//       setActiveTab("Patient History");
//     } catch (err) {
//       setFormError(err.message || "Failed to create prescription");
//     } finally {
//       setCreating(false);
//     }
//   };

//   const tabs = [
//     "Details",
//     "Patient History",
//     ...((user?.role === "admin" || user?.role === "doctor") &&
//     appointment?.status === "Scheduled"
//       ? ["Add Prescription"]
//       : []),
//   ];

//   return (
//     <div>
//       <Header />
//       <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
//         <div className="mx-auto max-w-4xl px-4 py-10">
//           <div className="mb-6">
//             <Link
//               href="/dashboard"
//               className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
//             >
//               <ArrowLeft className="h-4 w-4" /> Back to Dashboard
//             </Link>
//           </div>

//           <h1 className="text-2xl font-semibold text-black">
//             Appointment details
//           </h1>
//           <p className="mt-1 text-sm text-black">
//             View patient info and appointment history.
//           </p>

//           <div className="mt-5 inline-flex gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm">
//             {tabs.map((tab) => (
//               <button
//                 key={tab}
//                 type="button"
//                 onClick={() => setActiveTab(tab)}
//                 className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
//                   activeTab === tab
//                     ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow"
//                     : "text-black hover:text-black"
//                 }`}
//                 aria-pressed={activeTab === tab}
//               >
//                 {tab}
//               </button>
//             ))}
//           </div>

//           {loading && (
//             <div className="mt-8 flex items-center gap-2 text-black">
//               <Clock className="h-5 w-5 animate-spin" />
//               <span className="text-sm">Loading...</span>
//             </div>
//           )}

//           {error && (
//             <p className="mt-6 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-600">
//               {error}
//             </p>
//           )}

//           {!loading && !error && appointment && (
//             <div className="mt-8 space-y-6">
//               {/* Overview */}
//               {activeTab === "Details" && (
//                 <div className="rounded-3xl border border-slate-100 bg-white/90 p-6 shadow-lg shadow-indigo-100/30 backdrop-blur">
//                   <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
//                     <div className="space-y-2">
//                       <div className="flex items-center gap-3">
//                         <span
//                           className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
//                             STATUS_CLASSES[appointment.status] ||
//                             "bg-slate-100 text-black border-slate-200"
//                           }`}
//                         >
//                           <CalendarCheck className="h-3 w-3" />
//                           {String(appointment.status || "").replace("_", " ")}
//                         </span>
//                         <span className="text-sm text-black">
//                           {formatDateTime(appointment.appointmentStart)}
//                         </span>
//                       </div>
//                       <div className="text-sm text-black">
//                         <div className="font-semibold text-black">
//                           Doctor: {appointment.doctorFirstName ?? "Doctor"}{" "}
//                           {appointment.doctorLastName ?? ""}
//                         </div>
//                         {appointment.notes && (
//                           <p className="mt-1 text-xs text-black">
//                             <NotebookPen className="mr-1 inline h-3 w-3" />
//                             {appointment.notes}
//                           </p>
//                         )}
//                       </div>
//                     </div>
//                     <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-5 py-4 min-w-[240px]">
//                       <p className="text-xs font-medium uppercase tracking-widest text-black">
//                         Patient
//                       </p>
//                       <div className="mt-2 flex items-center gap-2 text-sm font-medium text-black">
//                         <User2 className="h-4 w-4 text-indigo-500" />
//                         {appointment.patientFullName ?? "Patient"}
//                       </div>
//                       {appointment.patientEmail && (
//                         <p className="mt-1 text-xs text-black">
//                           {appointment.patientEmail}
//                         </p>
//                       )}
//                       {appointment.patientPhone && (
//                         <p className="mt-1 text-xs text-black">
//                           {appointment.patientPhone}
//                         </p>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               )}

//               {activeTab === "Patient History" && (
//                 <div className="rounded-3xl border border-slate-100 bg-white/90 p-6 shadow-lg shadow-indigo-100/30 backdrop-blur">
//                   <h2 className="text-lg font-semibold text-black">
//                     Prescription history
//                   </h2>
//                   {loadingPresc ? (
//                     <div className="mt-3 flex items-center gap-2 text-black">
//                       <Clock className="h-4 w-4 animate-spin" />
//                       <span className="text-sm">Loading prescriptions...</span>
//                     </div>
//                   ) : prescriptions.length === 0 ? (
//                     <p className="mt-3 text-sm text-black">
//                       No prescriptions found for this patient.
//                     </p>
//                   ) : (
//                     <div className="mt-4 divide-y divide-slate-100">
//                       {prescriptions.map((p) => (
//                         <div key={p.prescriptionId} className="py-4">
//                           <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
//                             <div className="flex items-center gap-3">
//                               <span
//                                 className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
//                                   STATUS_CLASSES[p.status] ||
//                                   "bg-slate-100 text-black border-slate-200"
//                                 }`}
//                               >
//                                 <CalendarCheck className="h-3 w-3" />
//                                 {String(p.status || "").replace("_", " ")}
//                               </span>
//                               <span className="text-sm text-black">
//                                 {formatDateTime(p.createdAt)}
//                               </span>
//                             </div>
//                             <div className="text-sm text-black">
//                               {p.doctorFirstName ?? "Doctor"}{" "}
//                               {p.doctorLastName ?? ""}
//                             </div>
//                           </div>
//                           {(p.diagnosis || p.patientSummary) && (
//                             <p className="mt-2 text-xs text-black">
//                               <NotebookPen className="mr-1 inline h-3 w-3" />
//                               {[p.diagnosis, p.patientSummary]
//                                 .filter(Boolean)
//                                 .join(" • ")}
//                             </p>
//                           )}
//                           {Array.isArray(p.items) && p.items.length > 0 && (
//                             <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-black">
//                               {p.items.map((it) => (
//                                 <li key={it.itemId}>
//                                   <span className="font-medium">
//                                     {it.medicineName}
//                                   </span>
//                                   {it.strength ? `, ${it.strength}` : ""}
//                                   {it.frequency ? ` • ${it.frequency}` : ""}
//                                   {it.durationValue
//                                     ? ` • ${it.durationValue} ${it.durationUnit}`
//                                     : ""}
//                                 </li>
//                               ))}
//                             </ul>
//                           )}
//                           {Array.isArray(p.files) && p.files.length > 0 && (
//                             <div className="mt-3 flex flex-wrap gap-2">
//                               {p.files.map((f) => (
//                                 <a
//                                   key={f.fileId}
//                                   href={f.fileUrl}
//                                   target="_blank"
//                                   rel="noopener noreferrer"
//                                   className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-black hover:border-slate-300"
//                                 >
//                                   View file
//                                 </a>
//                               ))}
//                             </div>
//                           )}
//                         </div>
//                       ))}
//                     </div>
//                   )}
//                 </div>
//               )}

//               {activeTab === "Add Prescription" &&
//                 (user?.role === "admin" || user?.role === "doctor") &&
//                 appointment?.status === "Scheduled" && (
//                   <div className="rounded-3xl border border-slate-100 bg-white/90 p-6 shadow-lg shadow-indigo-100/30 backdrop-blur">
//                     <h2 className="text-lg font-semibold text-black">
//                       Add prescription
//                     </h2>
//                     <p className="mt-1 text-sm text-black">
//                       Create a prescription for this appointment. Attach images
//                       if needed.
//                     </p>

//                     {formError && (
//                       <p className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs text-amber-700">
//                         {formError}
//                       </p>
//                     )}
//                     {formSuccess && (
//                       <p className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
//                         {formSuccess}
//                       </p>
//                     )}

//                     <form
//                       className="mt-5 space-y-5"
//                       onSubmit={handleCreatePrescription}
//                     >
//                       {/* Header fields */}
//                       <div className="grid gap-4 md:grid-cols-2">
//                         <div className="md:col-span-2">
//                           <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                             Diagnosis
//                           </label>
//                           <textarea
//                             name="diagnosis"
//                             value={prescForm.diagnosis}
//                             onChange={handleHeaderChange}
//                             rows={2}
//                             className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                             placeholder="e.g., Pulpitis, caries in molar"
//                           />
//                         </div>
//                         <div className="md:col-span-2">
//                           <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                             Patient summary
//                           </label>
//                           <textarea
//                             name="patientSummary"
//                             value={prescForm.patientSummary}
//                             onChange={handleHeaderChange}
//                             rows={2}
//                             className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                             placeholder="Clinical findings / summary"
//                           />
//                         </div>
//                         <div className="md:col-span-2">
//                           <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                             Advice
//                           </label>
//                           <textarea
//                             name="advice"
//                             value={prescForm.advice}
//                             onChange={handleHeaderChange}
//                             rows={2}
//                             className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                             placeholder="After-care instructions"
//                           />
//                         </div>
//                         <div>
//                           <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                             Follow-up date
//                           </label>
//                           <input
//                             type="date"
//                             name="followUpDate"
//                             value={prescForm.followUpDate}
//                             onChange={handleHeaderChange}
//                             className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                           />
//                         </div>
//                         <div>
//                           <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                             Appointment status
//                           </label>
//                           <select
//                             name="appointmentStatus"
//                             value={prescForm.appointmentStatus}
//                             onChange={handleHeaderChange}
//                             className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                           >
//                             <option value="scheduled">scheduled</option>
//                             <option value="completed">completed</option>
//                             <option value="cancelled">cancelled</option>
//                             <option value="no_show">no_show</option>
//                             <option value="rescheduled">rescheduled</option>
//                           </select>
//                         </div>
//                       </div>

//                       {/* Items */}
//                       <div className="mt-4 space-y-4">
//                         <div className="flex items-center justify-between">
//                           <h3 className="text-sm font-semibold text-black">
//                             Medicines
//                           </h3>
//                           <button
//                             type="button"
//                             onClick={addItem}
//                             className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-black hover:border-slate-300"
//                           >
//                             <Plus className="h-3 w-3" /> Add item
//                           </button>
//                         </div>

//                         {prescForm.items.map((it, idx) => (
//                           <div
//                             key={idx}
//                             className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
//                           >
//                             <div className="grid gap-3 md:grid-cols-4">
//                               <div className="md:col-span-2">
//                                 <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                                   Medicine name *
//                                 </label>
//                                 <input
//                                   type="text"
//                                   value={it.medicineName}
//                                   onChange={(e) =>
//                                     updateItemField(
//                                       idx,
//                                       "medicineName",
//                                       e.target.value
//                                     )
//                                   }
//                                   className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                                   placeholder="Medicine Name"
//                                 />
//                               </div>
//                               <div>
//                                 <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                                   Strength
//                                 </label>
//                                 <input
//                                   type="text"
//                                   value={it.strength}
//                                   onChange={(e) =>
//                                     updateItemField(
//                                       idx,
//                                       "strength",
//                                       e.target.value
//                                     )
//                                   }
//                                   className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                                   placeholder="500 mg"
//                                 />
//                               </div>
//                               <div>
//                                 <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                                   Form
//                                 </label>
//                                 <select
//                                   value={it.form}
//                                   onChange={(e) =>
//                                     updateItemField(idx, "form", e.target.value)
//                                   }
//                                   className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                                 >
//                                   <option value="tablet">Tablet</option>
//                                   <option value="capsule">Capsule</option>
//                                   <option value="syrup">Syrup</option>
//                                   <option value="ointment">Ointment</option>
//                                   <option value="injection">Injection</option>
//                                   <option value="drops">Drops</option>
//                                   <option value="gel">Gel</option>
//                                   <option value="patch">Patch</option>
//                                   <option value="other">Other</option>
//                                 </select>
//                               </div>
//                               <div>
//                                 <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                                   Dosage
//                                 </label>
//                                 <div className="grid grid-cols-2 gap-2">
//                                   <input
//                                     type="number"
//                                     min="0"
//                                     step="0.25"
//                                     value={it.dosageAmount}
//                                     onChange={(e) =>
//                                       updateItemField(
//                                         idx,
//                                         "dosageAmount",
//                                         e.target.value
//                                       )
//                                     }
//                                     className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                                     placeholder="1"
//                                   />
//                                   <select
//                                     value={it.dosageUnit}
//                                     onChange={(e) =>
//                                       updateItemField(
//                                         idx,
//                                         "dosageUnit",
//                                         e.target.value
//                                       )
//                                     }
//                                     className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                                   >
//                                     <option value="mg">mg</option>
//                                     <option value="g">g</option>
//                                     <option value="mcg">mcg</option>
//                                     <option value="ml">ml</option>
//                                     <option value="units">units</option>
//                                     <option value="tablet">tablet</option>
//                                     <option value="capsule">capsule</option>
//                                   </select>
//                                 </div>
//                               </div>
//                               <div>
//                                 <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                                   Frequency *
//                                 </label>
//                                 <input
//                                   type="text"
//                                   value={it.frequency}
//                                   onChange={(e) =>
//                                     updateItemField(
//                                       idx,
//                                       "frequency",
//                                       e.target.value
//                                     )
//                                   }
//                                   className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                                   placeholder="1-0-1 / BID / TID"
//                                 />
//                               </div>
//                               <div>
//                                 <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                                   Route
//                                 </label>
//                                 <select
//                                   value={it.route}
//                                   onChange={(e) =>
//                                     updateItemField(
//                                       idx,
//                                       "route",
//                                       e.target.value
//                                     )
//                                   }
//                                   className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                                 >
//                                   <option value="oral">oral</option>
//                                   <option value="topical">topical</option>
//                                   <option value="inhalation">inhalation</option>
//                                   <option value="ophthalmic">ophthalmic</option>
//                                   <option value="otic">otic</option>
//                                   <option value="nasal">nasal</option>
//                                   <option value="iv">iv</option>
//                                   <option value="im">im</option>
//                                   <option value="subcutaneous">
//                                     subcutaneous
//                                   </option>
//                                   <option value="other">other</option>
//                                 </select>
//                               </div>
//                               <div>
//                                 <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                                   Duration
//                                 </label>
//                                 <div className="grid grid-cols-2 gap-2">
//                                   <input
//                                     type="number"
//                                     min="0"
//                                     value={it.durationValue}
//                                     onChange={(e) =>
//                                       updateItemField(
//                                         idx,
//                                         "durationValue",
//                                         e.target.value
//                                       )
//                                     }
//                                     className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                                     placeholder="5"
//                                   />
//                                   <select
//                                     value={it.durationUnit}
//                                     onChange={(e) =>
//                                       updateItemField(
//                                         idx,
//                                         "durationUnit",
//                                         e.target.value
//                                       )
//                                     }
//                                     className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                                   >
//                                     <option value="days">days</option>
//                                     <option value="weeks">weeks</option>
//                                     <option value="months">months</option>
//                                   </select>
//                                 </div>
//                               </div>
//                               <div>
//                                 <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                                   Qty
//                                 </label>
//                                 <input
//                                   type="number"
//                                   min="0"
//                                   value={it.quantity}
//                                   onChange={(e) =>
//                                     updateItemField(
//                                       idx,
//                                       "quantity",
//                                       e.target.value
//                                     )
//                                   }
//                                   className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                                   placeholder="10"
//                                 />
//                               </div>
//                               <div>
//                                 <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                                   Refills
//                                 </label>
//                                 <input
//                                   type="number"
//                                   min="0"
//                                   value={it.refills}
//                                   onChange={(e) =>
//                                     updateItemField(
//                                       idx,
//                                       "refills",
//                                       e.target.value
//                                     )
//                                   }
//                                   className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                                   placeholder="0"
//                                 />
//                               </div>
//                               <div className="md:col-span-2">
//                                 <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                                   Instructions
//                                 </label>
//                                 <input
//                                   type="text"
//                                   value={it.instructions}
//                                   onChange={(e) =>
//                                     updateItemField(
//                                       idx,
//                                       "instructions",
//                                       e.target.value
//                                     )
//                                   }
//                                   className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none"
//                                   placeholder="e.g., after food"
//                                 />
//                               </div>
//                             </div>
//                             <div className="mt-3 flex justify-end">
//                               {prescForm.items.length > 1 && (
//                                 <button
//                                   type="button"
//                                   onClick={() => removeItem(idx)}
//                                   className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-600 hover:border-rose-300"
//                                 >
//                                   <Trash2 className="h-3 w-3" /> Remove
//                                 </button>
//                               )}
//                             </div>
//                           </div>
//                         ))}
//                       </div>

//                       {/* Files */}
//                       <div className="mt-4">
//                         <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
//                           Attach images / PDF
//                         </label>
//                         <input
//                           type="file"
//                           multiple
//                           accept=".jpg,.jpeg,.png,.webp,.pdf"
//                           onChange={handleFilesChange}
//                           className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-black shadow-inner file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-indigo-600 focus:border-indigo-400 focus:outline-none"
//                         />
//                       </div>

//                       <div className="pt-2">
//                         <button
//                           type="submit"
//                           disabled={creating}
//                           className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:from-blue-400 hover:to-purple-700 disabled:cursor-not-allowed disabled:opacity-70"
//                         >
//                           {creating ? (
//                             <>
//                               <Clock className="h-4 w-4 animate-spin" />{" "}
//                               Saving...
//                             </>
//                           ) : (
//                             <>
//                               <Upload className="h-4 w-4" /> Save prescription
//                             </>
//                           )}
//                         </button>
//                       </div>
//                     </form>
//                   </div>
//                 )}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }





























































"use client";
import { Mail, Phone } from "lucide-react";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CalendarCheck,
  Clock,
  NotebookPen,
  User2,
  ArrowLeft,
  Plus,
  Trash2,
  Upload,
  FileText,
  AlertCircle,
  CheckCircle2,
  MapPin, 
} from "lucide-react";
import { format } from "date-fns";
import Header from "../../components/Header";
import useAuthStore from "../../store/authStore";

const STATUS_CLASSES = {
  scheduled: "bg-blue-50 text-blue-600 border-blue-100",
  completed: "bg-emerald-50 text-emerald-600 border-emerald-100",
  cancelled: "bg-rose-50 text-rose-600 border-rose-100",
  rescheduled: "bg-amber-50 text-amber-600 border-amber-100",
  no_show: "bg-gray-100 text-gray-600 border-gray-200",
  issued: "bg-violet-50 text-violet-600 border-violet-100",
};

// Utility functions
function parseDate(value) {
  if (!value) return null;
  const normalized =
    typeof value === "string" ? value.replace(" ", "T") : value;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDateTime(value) {
  const d = parseDate(value);
  if (!d) return value || "—";
  return format(d, "dd MMM yyyy • hh:mm a");
}

function normalizeStatus(status) {
  if (!status) return 'scheduled';
  return status.toLowerCase().replace(' ', '_');
}

// Custom hook for prescription form
const usePrescriptionForm = (initialState) => {
  const [form, setForm] = useState(initialState);
  
  const updateField = useCallback((field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  }, []);
  
  const updateItem = useCallback((index, field, value) => {
    setForm(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  }, []);
  
  const addItem = useCallback(() => {
    setForm(prev => ({
      ...prev,
      items: [...prev.items, initialState.items[0]]
    }));
  }, [initialState.items]);
  
  const removeItem = useCallback((index) => {
    setForm(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  }, []);
  
  const resetForm = useCallback(() => {
    setForm(initialState);
  }, [initialState]);
  
  return {
    form,
    updateField,
    updateItem,
    addItem,
    removeItem,
    resetForm
  };
};

// Common medicines for auto-fill
const COMMON_MEDICINES = {
  'Amoxicillin': { form: 'capsule', strength: '500mg', dosageUnit: 'mg', dosageAmount: '500' },
  'Ibuprofen': { form: 'tablet', strength: '400mg', dosageUnit: 'mg', dosageAmount: '400' },
  'Paracetamol': { form: 'tablet', strength: '500mg', dosageUnit: 'mg', dosageAmount: '500' },
  'Clindamycin': { form: 'capsule', strength: '300mg', dosageUnit: 'mg', dosageAmount: '300' },
  'Metronidazole': { form: 'tablet', strength: '400mg', dosageUnit: 'mg', dosageAmount: '400' },
};

// Initial form state
const INITIAL_FORM_STATE = {
  diagnosis: "",
  patientSummary: "",
  advice: "",
  followUpDate: "",
  appointmentStatus: "completed",
  items: [
    {
      medicineName: "",
      brandName: "",
      form: "tablet",
      strength: "",
      dosageAmount: "",
      dosageUnit: "mg",
      frequency: "",
      route: "oral",
      durationValue: "",
      durationUnit: "days",
      quantity: "",
      refills: "0",
      startDate: "",
      endDate: "",
      instructions: "",
      isGeneric: true,
    },
  ],
};

export default function AppointmentDetailsPage() {
  const params = useParams();
  const id = params?.id;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [appointment, setAppointment] = useState(null);
  const [history, setHistory] = useState([]);
  const { user } = useAuthStore();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loadingPresc, setLoadingPresc] = useState(false);

  // Create prescription form state
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [files, setFiles] = useState([]);
  const [activeTab, setActiveTab] = useState("Details");

  // Use custom hook for form management
  const { 
    form: prescForm, 
    updateField, 
    updateItem, 
    addItem, 
    removeItem,
    resetForm 
  } = usePrescriptionForm(INITIAL_FORM_STATE);

  // Form validation
  // const validatePrescriptionForm = useCallback((form, files) => {
  //   const errors = [];
    
  //   // Validate required medicine fields
  //   form.items.forEach((item, index) => {
  //     if (!item.medicineName?.trim()) {
  //       errors.push(`Medicine name is required for item ${index + 1}`);
  //     }
  //     if (!item.frequency?.trim()) {
  //       errors.push(`Frequency is required for item ${index + 1}`);
  //     }
  //   });

  //   // Check for duplicate medicines
  //   const medicineNames = form.items
  //     .map(item => item.medicineName.toLowerCase().trim())
  //     .filter(name => name.length > 0);
    
  //   const uniqueNames = new Set(medicineNames);
  //   if (uniqueNames.size !== medicineNames.length) {
  //     errors.push("Duplicate medicine names found. Please remove duplicates.");
  //   }

  //   // Validate files
  //   if (files.length > 3) {
  //     errors.push("Maximum 3 files allowed");
  //   }
    
  //   files.forEach(file => {
  //     if (file.size > 5 * 1024 * 1024) {
  //       errors.push(`File ${file.name} exceeds 5MB limit`);
  //     }
  //     if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
  //       errors.push(`File ${file.name} must be an image or PDF`);
  //     }
  //   });

  //   return errors;
  // }, []);
const validatePrescriptionForm = useCallback((form, files) => {
  const errors = [];

  // Optional: only check duplicates if medicineName exists
  const medicineNames = form.items
    .map(item => item.medicineName?.toLowerCase().trim())
    .filter(name => name && name.length > 0);

  const uniqueNames = new Set(medicineNames);
  if (uniqueNames.size !== medicineNames.length) {
    errors.push("Duplicate medicine names found. Please remove duplicates.");
  }

  // Validate files
  if (files.length > 3) {
    errors.push("Maximum 3 files allowed");
  }

  files.forEach(file => {
    if (file.size > 5 * 1024 * 1024) {
      errors.push(`File ${file.name} exceeds 5MB limit`);
    }
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      errors.push(`File ${file.name} must be an image or PDF`);
    }
  });

  return errors;
}, []);

  // Enhanced file upload with progress
  const handleFileUpload = useCallback(async (prescriptionId) => {
    if (files.length === 0) return true;
    
    const formData = new FormData();
    formData.append("prescriptionId", String(prescriptionId));
    files.forEach((f) => formData.append("files", f));

    try {
      setUploading(true);
      setUploadProgress(0);

      const xhr = new XMLHttpRequest();
      
      const uploadPromise = new Promise((resolve, reject) => {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const percent = Math.round((e.loaded / e.total) * 100);
            setUploadProgress(percent);
          }
        });

        xhr.onload = () => {
          if (xhr.status === 200) {
            resolve(xhr.response);
          } else {
            reject(new Error(`Upload failed with status ${xhr.status}`));
          }
        };
        
        xhr.onerror = () => reject(new Error('Upload failed'));
        xhr.open('POST', '/api/uploads/prescriptions');
        xhr.send(formData);
      });

      await uploadPromise;
      return true;
    } catch (err) {
      console.warn("Upload failed, but prescription was created", err);
      return false;
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  }, [files]);

  // Auto-fill common medicine patterns
  const handleMedicineNameChange = useCallback((index, value) => {
    updateItem(index, 'medicineName', value);
    
    // Auto-fill if common medicine
    const common = COMMON_MEDICINES[value];
    if (common) {
      Object.entries(common).forEach(([field, fieldValue]) => {
        updateItem(index, field, fieldValue);
      });
    }
  }, [updateItem]);

  // Load appointment data
  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(`/api/appointments/${id}`);
        if (!res.ok) {
          throw new Error(`Failed to load appointment: ${res.status}`);
        }
        const data = await res.json();
        if (!mounted) return;
        setAppointment(data?.appointment ?? null);
        setHistory(data?.history ?? []);
      } catch (err) {
        if (!mounted) return;
        setError(err.message || "Unable to load appointment");
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    }
    if (id) load();
    return () => {
      mounted = false;
    };
  }, [id]);
  // Add this function to update appointment status
const updateAppointmentStatus = async (appointmentId, status) => {
  try {
    const response = await fetch(`/api/appointments/${appointmentId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      throw new Error('Failed to update appointment status');
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating appointment status:', error);
    throw error;
  }
};
const loadPrescriptions = async () => {
  try {
    if (!appointment?.patientId) return;
    
    setLoadingPresc(true);
    const res = await fetch(`/api/prescriptions?patientId=${appointment.patientId}`);
    
    if (!res.ok) {
      throw new Error(`Failed to load prescriptions: ${res.status}`);
    }
    
    const data = await res.json();
    setPrescriptions(Array.isArray(data?.prescriptions) ? data.prescriptions : []);
  } catch (err) {
    console.error("Error loading prescriptions:", err);
    setPrescriptions([]);
  } finally {
    setLoadingPresc(false);
  }
};
// Load patient prescriptions history when appointment is available
useEffect(() => {
  let mounted = true;
  async function loadPrescriptions() {
    try {
      if (!appointment?.patientId) return;
      setLoadingPresc(true);
      const res = await fetch(
        `/api/prescriptions?patientId=${appointment.patientId}`
      );
      if (!res.ok)
        throw new Error(`Failed to load prescriptions: ${res.status}`);
      const data = await res.json();
      if (!mounted) return;
      setPrescriptions(
        Array.isArray(data?.prescriptions) ? data.prescriptions : []
      );
    } catch (e) {
      if (!mounted) return;
      // Non-fatal; show empty state
      setPrescriptions([]);
    } finally {
      if (!mounted) return;
      setLoadingPresc(false);
    }
  }
  loadPrescriptions();
  return () => {
    mounted = false;
  };
}, [appointment?.patientId]);
 

  // Handlers for prescription form
  const handleHeaderChange = (e) => {
    const { name, value } = e.target;
    setFormError("");
    updateField(name, value);
  };

  const handleFilesChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    
    // Validate file count
    if (selectedFiles.length > 3) {
      setFormError("You can upload up to 3 files only.");
      return;
    }
    
    setFiles(selectedFiles);
    setFormError("");
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  // const handleCreatePrescription = async (e) => {
  //   e.preventDefault();
  //   try {
  //     setCreating(true);
  //     setFormSuccess("");
  //     setFormError("");

  //     if (!appointment) throw new Error("Missing appointment context");
      
  //     // Validate appointment status
  //     if (normalizeStatus(appointment.status) !== 'scheduled') {
  //       throw new Error(
  //         "Prescription can only be created for scheduled appointments"
  //       );
  //     }

  //     // Validate form
  //     const validationErrors = validatePrescriptionForm(prescForm, files);
  //     if (validationErrors.length > 0) {
  //       setFormError(validationErrors.join(', '));
  //       return;
  //     }

  //     // Prepare items payload
  //     const items = (prescForm.items || [])
  //       .filter((it) => it.medicineName?.trim() && it.frequency?.trim())
  //       .map((it) => ({
  //         ...it,
  //         dosageAmount: it.dosageAmount ? Number(it.dosageAmount) : null,
  //         durationValue: it.durationValue ? Number(it.durationValue) : null,
  //         quantity: it.quantity ? Number(it.quantity) : null,
  //         refills: it.refills ? Number(it.refills) : 0,
  //       }));

  //     const payload = {
  //       patientId: appointment.patientId,
  //       doctorId: appointment.doctorId,
  //       appointmentId: appointment.appointmentId,
  //       diagnosis: prescForm.diagnosis?.trim() || null,
  //       patientSummary: prescForm.patientSummary?.trim() || null,
  //       advice: prescForm.advice?.trim() || null,
  //       followUpDate: prescForm.followUpDate || null,
  //       status: "issued",
  //       appointmentStatus: prescForm.appointmentStatus || "completed",
  //       items,
  //     };

  //     // Create prescription
  //     const res = await fetch("/api/prescriptions", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify(payload),
  //     });
      
  //     const data = await res.json();
  //     if (!res.ok) {
  //       throw new Error(
  //         data?.message || `Failed to create prescription: ${res.status}`
  //       );
  //     }

  //     const prescriptionId = data.prescription_id;

  //     // Upload files if any
  //     if (files.length > 0 && prescriptionId) {
  //       const uploadSuccess = await handleFileUpload(prescriptionId);
  //       if (!uploadSuccess) {
  //         console.warn("Files upload failed, but prescription was created");
  //       }
  //     }

  //     // Success handling
  //     setFormSuccess("Prescription created successfully!");
  //     resetForm();
  //     setFiles([]);
      
  //     // Update local appointment status
  //     setAppointment((prev) => 
  //       prev ? { ...prev, status: prescForm.appointmentStatus || "completed" } : prev
  //     );

  //     // Refresh prescriptions and switch to history tab
  //     try {
  //       const prescRes = await fetch(
  //         `/api/prescriptions?patientId=${appointment.patientId}`
  //       );
  //       if (prescRes.ok) {
  //         const prescData = await prescRes.json();
  //         setPrescriptions(
  //           Array.isArray(prescData?.prescriptions)
  //             ? prescData.prescriptions
  //             : []
  //         );
  //       }
  //     } catch (refreshError) {
  //       console.warn("Failed to refresh prescriptions:", refreshError);
  //     }
      
  //     setActiveTab("Patient History");
  //   } catch (err) {
  //     setFormError(err.message || "Failed to create prescription");
  //   } finally {
  //     setCreating(false);
  //   }
  // };

  // Memoized prescription history for performance
// const handleCreatePrescription = async (e) => {
//   e.preventDefault();
  
//   try {
//     setCreating(true); // Use existing 'creating' state instead of 'setCreatingPrescription'
//     setFormError("");
//     setFormSuccess("");

//     if (!appointment) throw new Error("Missing appointment context");
    
//     // Validate appointment status
//     if (normalizeStatus(appointment.status) !== 'scheduled') {
//       throw new Error(
//         "Prescription can only be created for scheduled appointments"
//       );
//     }

//     // Validate form
//     const validationErrors = validatePrescriptionForm(prescForm, files);
//     if (validationErrors.length > 0) {
//       setFormError(validationErrors.join(', '));
//       return;
//     }

//     // Prepare items payload
//     const items = (prescForm.items || [])
//       .filter((it) => it.medicineName?.trim() && it.frequency?.trim())
//       .map((it) => ({
//         medicine_name: it.medicineName,
//         brand_name: it.brandName,
//         form: it.form,
//         strength: it.strength,
//         dosage_amount: it.dosageAmount ? Number(it.dosageAmount) : null,
//         dosage_unit: it.dosageUnit,
//         frequency: it.frequency,
//         route: it.route,
//         duration_value: it.durationValue ? Number(it.durationValue) : null,
//         duration_unit: it.durationUnit,
//         quantity: it.quantity ? Number(it.quantity) : null,
//         refills: it.refills ? Number(it.refills) : 0,
//         start_date: it.startDate,
//         end_date: it.endDate,
//         instructions: it.instructions,
//         is_generic: it.isGeneric,
//       }));

//     const payload = {
//       patient_id: appointment.patientId || appointment.patient_id,
//       doctor_id: appointment.doctorId || appointment.doctor_id,
//       appointment_id: appointment.appointmentId || appointment.appointment_id,
//       diagnosis: prescForm.diagnosis?.trim() || null,
//       patient_summary: prescForm.patientSummary?.trim() || null,
//       advice: prescForm.advice?.trim() || null,
//       follow_up_date: prescForm.followUpDate || null,
//       status: "issued",
//       items,
//     };

//     console.log("Sending prescription payload:", payload);

//     // Create prescription
//     const res = await fetch("/api/prescriptions", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload),
//     });
    
//     const data = await res.json();
//     if (!res.ok) {
//       throw new Error(
//         data?.message || `Failed to create prescription: ${res.status}`
//       );
//     }

//     const prescriptionId = data.prescription_id;

//     // Upload files if any
//     if (files.length > 0 && prescriptionId) {
//       const uploadSuccess = await handleFileUpload(prescriptionId);
//       if (!uploadSuccess) {
//         console.warn("Files upload failed, but prescription was created");
//       }
//     }

//     // Success handling
//     setFormSuccess("Prescription created successfully!");
//     resetForm();
//     setFiles([]);
    
//     // Update local appointment status
//     setAppointment((prev) => 
//       prev ? { ...prev, status: prescForm.appointmentStatus || "completed" } : prev
//     );

//     // Refresh prescriptions and switch to history tab
//     try {
//       const prescRes = await fetch(
//         `/api/prescriptions?patientId=${appointment.patientId}`
//       );
//       if (prescRes.ok) {
//         const prescData = await prescRes.json();
//         setPrescriptions(
//           Array.isArray(prescData?.prescriptions)
//             ? prescData.prescriptions
//             : []
//         );
//       }
//     } catch (refreshError) {
//       console.warn("Failed to refresh prescriptions:", refreshError);
//     }
    
//     setActiveTab("Patient History");
//   } catch (err) {
//     setFormError(err.message || "Failed to create prescription");
//   } finally {
//     setCreating(false); // Use existing 'creating' state
//   }
// };
const handleCreatePrescription = async (e) => {
  e.preventDefault();
  
  try {
    setCreating(true);
    setFormError("");
    setFormSuccess("");

    if (!appointment) throw new Error("Missing appointment context");
    
    // Validate appointment status
    if (normalizeStatus(appointment.status) !== 'scheduled') {
      throw new Error(
        "Prescription can only be created for scheduled appointments"
      );
    }

    // Validate form
    const validationErrors = validatePrescriptionForm(prescForm, files);
    if (validationErrors.length > 0) {
      setFormError(validationErrors.join(', '));
      return;
    }

    // Prepare items payload
    const items = (prescForm.items || [])
      .filter((it) => it.medicineName?.trim() && it.frequency?.trim())
      .map((it) => ({
        medicine_name: it.medicineName,
        brand_name: it.brandName,
        form: it.form,
        strength: it.strength,
        dosage_amount: it.dosageAmount ? Number(it.dosageAmount) : null,
        dosage_unit: it.dosageUnit,
        frequency: it.frequency,
        route: it.route,
        duration_value: it.durationValue ? Number(it.durationValue) : null,
        duration_unit: it.durationUnit,
        quantity: it.quantity ? Number(it.quantity) : null,
        refills: it.refills ? Number(it.refills) : 0,
        start_date: it.startDate,
        end_date: it.endDate,
        instructions: it.instructions,
        is_generic: it.isGeneric,
      }));

    const payload = {
      patient_id: appointment.patientId || appointment.patient_id,
      doctor_id: appointment.doctorId || appointment.doctor_id,
      appointment_id: appointment.appointmentId || appointment.appointment_id,
      diagnosis: prescForm.diagnosis?.trim() || null,
      patient_summary: prescForm.patientSummary?.trim() || null,
      advice: prescForm.advice?.trim() || null,
      follow_up_date: prescForm.followUpDate || null,
      status: "issued",
      items,
    };

    console.log("Sending prescription payload:", payload);

    // Create prescription
    const res = await fetch("/api/prescriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    
    const data = await res.json();
    if (!res.ok) {
      throw new Error(
        data?.message || `Failed to create prescription: ${res.status}`
      );
    }

    const prescriptionId = data.prescription_id;

    // ✅ NEW: Update appointment status
    try {
      await updateAppointmentStatus(
        appointment.appointmentId || appointment.appointment_id, 
        prescForm.appointmentStatus || "completed"
      );
      console.log("Appointment status updated successfully");
    } catch (statusError) {
      console.error("Failed to update appointment status:", statusError);
      // Don't throw here - prescription was created successfully
      // You might want to show a warning instead
    }

    // Upload files if any
    if (files.length > 0 && prescriptionId) {
      const uploadSuccess = await handleFileUpload(prescriptionId);
      if (!uploadSuccess) {
        console.warn("Files upload failed, but prescription was created");
      }
    }

    // Success handling
    setFormSuccess("Prescription created successfully!");
    resetForm();
    setFiles([]);
    
    // Update local appointment status
    setAppointment((prev) => 
      prev ? { ...prev, status: prescForm.appointmentStatus || "completed" } : prev
    );

    // Refresh prescriptions and switch to history tab
    try {
      const prescRes = await fetch(
        `/api/prescriptions?patientId=${appointment.patientId}`
      );
      if (prescRes.ok) {
        const prescData = await prescRes.json();
        setPrescriptions(
          Array.isArray(prescData?.prescriptions)
            ? prescData.prescriptions
            : []
        );
      }
    } catch (refreshError) {
      console.warn("Failed to refresh prescriptions:", refreshError);
    }
    
    setActiveTab("Patient History");
  } catch (err) {
    setFormError(err.message || "Failed to create prescription");
  } finally {
    setCreating(false);
  }
};
  const prescriptionHistory = useMemo(() => {
    return prescriptions.map(p => ({
      ...p,
      formattedDate: formatDateTime(p.createdAt),
      statusClass: STATUS_CLASSES[p.status] || "bg-slate-100 text-black border-slate-200"
    }));
  }, [prescriptions]);

  const tabs = [
    "Details",
    "Patient History",
    ...((user?.role === "admin" || user?.role === "doctor") &&
    normalizeStatus(appointment?.status) === 'scheduled'
      ? ["Add Prescription"]
      : []),
  ];

  const canCreatePrescription = 
    (user?.role === "admin" || user?.role === "doctor") &&
    normalizeStatus(appointment?.status) === 'scheduled';

  return (
    <div>
      <Header />
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-10">
          {/* Back button */}
          <div className="mb-6">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Link>
          </div>

          {/* Header */}
          <h1 className="text-2xl font-semibold text-black">
            Appointment details
          </h1>
          <p className="mt-1 text-sm text-black">
            View patient info and appointment history.
          </p>

          {/* Tabs */}
          <div className="mt-5 inline-flex gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                  activeTab === tab
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow"
                    : "text-black hover:text-black"
                }`}
                aria-pressed={activeTab === tab}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Loading state */}
          {loading && (
            <div className="mt-8 flex items-center gap-2 text-black">
              <Clock className="h-5 w-5 animate-spin" />
              <span className="text-sm">Loading appointment details...</span>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="mt-6 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-rose-600" />
                <span className="text-sm text-rose-600">{error}</span>
              </div>
            </div>
          )}

          {/* Main content */}
          {!loading && !error && appointment && (
            <div className="mt-8 space-y-6">
              {/* Appointment Details Tab */}
{activeTab === "Details" && (
  <div className="rounded-3xl border border-slate-100 bg-white/90 p-6 shadow-lg shadow-indigo-100/30 backdrop-blur">
    <div className="flex flex-col gap-6 md:flex-row md:items-start">
      {/* Patient Image - Bigger and Clickable */}
      <div className="flex-shrink-0">
        <button 
          onClick={() => {
            if (!appointment.patientImage) return;
            
            // Create modal for enlarged image
            const modal = document.createElement('div');
            modal.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4';
            modal.innerHTML = `
              <div class="relative max-w-4xl max-h-full">
                <img 
                  src="${appointment.patientImage}" 
                  alt="Patient profile" 
                  class="max-w-full max-h-full object-contain rounded-lg"
                />
                <button 
                  onclick="this.parentElement.parentElement.remove()"
                  class="absolute top-4 right-4 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 transition-all"
                >
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </button>
              </div>
            `;
            document.body.appendChild(modal);
            
            // Close modal on background click
            modal.addEventListener('click', (e) => {
              if (e.target === modal) {
                modal.remove();
              }
            });
          }}
          className="cursor-pointer"
          disabled={!appointment.patientImage}
        >
          {appointment.patientImage ? (
            <img 
              src={appointment.patientImage} 
              alt="Patient profile"
              className="h-24 w-24 rounded-full object-cover border-2 border-indigo-100 shadow-sm"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div className="h-24 w-24 rounded-full bg-indigo-100 flex items-center justify-center border-2 border-indigo-200">
              <User2 className="h-10 w-10 text-indigo-500" />
            </div>
          )}
        </button>
      </div>

      {/* All Details in Parallel */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Patient Information */}
        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-black mb-3">
              Patient Information
            </p>
            <div className="space-y-3">
              <div>
                <div className="text-lg font-semibold text-black">
                  {appointment.patientFullName ?? "Patient"}
                </div>
                {appointment.patientLocation && (
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className="h-4 w-4 text-black" />
                    <span className="text-sm text-black">
                      {appointment.patientLocation}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {appointment.patientEmail && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-indigo-500" />
                    <a 
                      href={`mailto:${appointment.patientEmail}`} 
                      className="hover:underline text-indigo-500"
                    >
                      {appointment.patientEmail}
                    </a>
                  </div>
                )}

                {appointment.patientPhone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-indigo-500" />
                    <a 
                      href={`tel:${appointment.patientPhone}`} 
                      className="hover:underline text-indigo-500"
                    >
                      {appointment.patientPhone}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Appointment Information */}
        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-black mb-3">
              Appointment Details
            </p>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                    STATUS_CLASSES[normalizeStatus(appointment.status)] ||
                    "bg-slate-100 text-black border-slate-200"
                  }`}
                >
                  <CalendarCheck className="h-3 w-3" />
                  {String(appointment.status || "").replace("_", " ")}
                </span>
                <span className="text-sm font-medium text-black">
                  {formatDateTime(appointment.appointmentStart)}
                </span>
              </div>

              <div>
                <div className="text-sm font-semibold text-black">
                  Doctor: {appointment.doctorFirstName ?? "Doctor"}{" "}
                  {appointment.doctorLastName ?? ""}
                </div>
              </div>

              {appointment.notes && (
                <div className="mt-2">
                  <div className="flex items-start gap-2 text-sm">
                    <NotebookPen className="h-4 w-4 text-black mt-0.5 flex-shrink-0" />
                    <span className="text-black">{appointment.notes}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
)}

            
{activeTab === "Patient History" && (
  <div className="rounded-3xl border border-slate-100 bg-white/90 p-6 shadow-lg shadow-indigo-100/30 backdrop-blur">
    <h2 className="text-lg font-semibold text-black">
      Prescription History - Complete Details
    </h2>
    {loadingPresc ? (
      <div className="mt-3 flex items-center gap-2 text-black">
        <Clock className="h-4 w-4 animate-spin" />
        <span className="text-sm">Loading prescriptions...</span>
      </div>
    ) : prescriptionHistory.length === 0 ? (
      <p className="mt-3 text-sm text-black">
        No prescriptions found for this patient.
      </p>
    ) : (
      <div className="mt-4 space-y-8">
        {prescriptionHistory.map((prescription, index) => (
          <div 
            key={prescription.prescription_id || `prescription-${index}-${prescription.created_at}`} 
            className="rounded-2xl border border-slate-200 bg-white p-6"
          >
            {/* Prescription Header */}
            <div className="border-b border-slate-200 pb-4 mb-4">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                      STATUS_CLASSES[prescription.status] || "bg-slate-100 text-black border-slate-200"
                    }`}
                  >
                    <CalendarCheck className="h-3 w-3" />
                    {String(prescription.status || "").toUpperCase()}
                  </span>
                
                  <span className="text-sm text-black">
                    Created: {formatDateTime(prescription.created_at)}
                  </span>
                  {prescription.updated_at && (
                    <span className="text-sm text-black">
                      Updated: {formatDateTime(prescription.updated_at)}
                    </span>
                  )}
                </div>
                {/* <div className="text-sm text-black">
                  <span className="font-medium">Appointment:</span> {prescription.appointment_id}
                </div> */}
              </div>
            </div>

            {/* Prescription Main Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-3">
                <h3 className="font-semibold text-black text-sm">Prescription Details</h3>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-black">Patient Name:</span>
                    <span className="font-medium text-black">{prescription.patient_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-black">Doctor Name:</span>
                    <span className="font-medium text-black">{prescription.doctor_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-black">Follow-up Date:</span>
                    <span className="font-medium  text-black">
                      {prescription.follow_up_date ? formatDateTime(prescription.follow_up_date) : '—'}
                    </span>
                  </div>
                  {prescription.prescription_image_url && (
                    <div className="flex justify-between">
                      <span className="text-black">Image URL:</span>
                      <a 
                        href={prescription.prescription_image_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="font-medium text-blue-600 hover:text-blue-800 truncate ml-2 max-w-[200px]"
                      >
                        View Image
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-black text-sm">Clinical Information</h3>
                <div className="space-y-2 text-sm">
                  {prescription.diagnosis && (
                    <div>
                      <div className="text-black mb-1">Diagnosis:</div>
                      <div className="bg-slate-50 rounded-lg p-3 text-black">
                        {prescription.diagnosis}
                      </div>
                    </div>
                  )}
                  {prescription.patient_summary && (
                    <div>
                      <div className="text-black mb-1">Patient Summary:</div>
                      <div className="bg-slate-50 rounded-lg p-3 text-black">
                        {prescription.patient_summary}
                      </div>
                    </div>
                  )}
                  {prescription.advice && (
                    <div>
                      <div className="text-black mb-1">Advice:</div>
                      <div className="bg-slate-50 rounded-lg p-3 text-black">
                        {prescription.advice}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Prescription Items */}
            {/* {Array.isArray(prescription.items) && prescription.items.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold text-black text-sm mb-3">Medicines ({prescription.items.length})</h3>
                <div className="space-y-3">
                  {prescription.items.map((item, itemIndex) => (
                    <div 
                      key={item.item_id || `item-${index}-${itemIndex}`}
                      className="border border-slate-200 rounded-lg p-4 bg-slate-50/50"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-black">
                          {item.medicine_name}
                          {item.brand_name && ` (${item.brand_name})`}
                          {item.is_generic && (
                            <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                              Generic
                            </span>
                          )}
                        </h4>
                        
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                       
                        <div>
                          <span className="text-black">Dosage:</span>
                          <div className="text-black font-medium">
                            {item.dosage_amount ? `${item.dosage_amount} ${item.dosage_unit}` : '—'}
                          </div>
                        </div>
                        <div>
                          <span className="text-black">Frequency:</span>
                          <div className="text-black font-medium">{item.frequency || '—'}</div>
                        </div>
                     
                        <div>
                          <span className="text-black">Duration:</span>
                          <div className="text-black font-medium">
                            {item.duration_value ? `${item.duration_value} ${item.duration_unit}` : '—'}
                          </div>
                        </div>
                        <div>
                          <span className="text-black">Quantity:</span>
                          <div className="text-black font-medium">{item.quantity || '—'}</div>
                        </div>
                        
                      </div>

                      {(item.start_date || item.end_date || item.instructions) && (
                        <div className="text-black grid grid-cols-1 md:grid-cols-3 gap-4 mt-3 pt-3 border-t border-slate-200 text-sm">
                          {item.start_date && (
                            <div>
                              <span className="text-black">Start:</span>
                              <div className="text-black font-medium">{formatDateTime(item.start_date)}</div>
                            </div>
                          )}
                          {item.end_date && (
                            <div>
                              <span className="text-black">End:</span>
                              <div className="text-black font-medium">{formatDateTime(item.end_date)}</div>
                            </div>
                          )}
                          {item.instructions && (
                            <div className="md:col-span-1">
                              <span className="text-black">Instructions:</span>
                              <div className="text-black font-medium">{item.instructions}</div>
                            </div>
                          )}
                        </div>
                      )}
                      
                     
                    </div>
                  ))}
                </div>
              </div>
            )} */}
{Array.isArray(prescription.items) && prescription.items.length > 0 && (
  <div className="mb-6">
    <h3 className="font-semibold text-black text-sm mb-3">Medicines ({prescription.items.length})</h3>
    <div className="space-y-3">
      {prescription.items.map((item, itemIndex) => (
        <div 
          key={item.item_id || `item-${index}-${itemIndex}`}
          className="border border-slate-200 rounded-lg p-4 bg-slate-50/50"
        >
          {/* All details in one line with better spacing */}
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <span className="font-semibold text-black">
              {item.medicine_name}
              {item.brand_name && ` (${item.brand_name})`}
              {item.is_generic && (
                <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  Generic
                </span>
              )}
            </span>
            
            <div>
              <span className="text-black">Dosage: </span>
              <span className="text-black font-medium">
                {item.dosage_amount ? `${item.dosage_amount} ${item.dosage_unit}` : '—'}
              </span>
            </div>
            
            <div>
              <span className="text-black">Frequency: </span>
              <span className="text-black font-medium">{item.frequency || '—'}</span>
            </div>
            
            <div>
              <span className="text-black">Duration: </span>
              <span className="text-black font-medium">
                {item.duration_value ? `${item.duration_value} ${item.duration_unit}` : '—'}
              </span>
            </div>
            
            <div>
              <span className="text-black">Quantity: </span>
              <span className="text-black font-medium">{item.quantity || '—'}</span>
            </div>
            
            {item.start_date && (
              <div>
                <span className="text-black">Start: </span>
                <span className="text-black font-medium">{formatDateTime(item.start_date)}</span>
              </div>
            )}
            
            {item.end_date && (
              <div>
                <span className="text-black">End: </span>
                <span className="text-black font-medium">{formatDateTime(item.end_date)}</span>
              </div>
            )}
            
            {item.instructions && (
              <div>
                <span className="text-black">Instructions: </span>
                <span className="text-black font-medium">{item.instructions}</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
)}
            {/* Prescription Files */}
        {Array.isArray(prescription.files) && prescription.files.length > 0 && (
  <div>
    <h3 className="font-semibold text-black text-sm mb-3">
      Attached Files ({prescription.files.length})
    </h3>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {prescription.files.map((file, fileIndex) => (
        <div 
          key={file.file_id || `file-${index}-${fileIndex}`}
          className="border border-slate-200 rounded-lg p-4 bg-white flex flex-col items-center"
        >
          {/* Image preview if image */}
          {file.mime_type.startsWith("image/") ? (
            <img
              src={file.file_url}
              alt={`File ${fileIndex + 1}`}
              className="max-h-32 object-contain rounded-md"
            />
          ) : (
            <FileText className="h-8 w-8 text-black" />
          )}

          {/* View file button */}
          {file.file_url && (
            <div className="mt-3 w-full">
              <a
                href={file.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 w-full justify-center rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100 border border-blue-200"
              >
                <FileText className="h-3 w-3" />
                View File
              </a>
            </div>
          )}
        </div>
      ))}
    </div>
  </div>
)}

            {/* No Items or Files Message */}
            {(!prescription.items || prescription.items.length === 0) && 
             (!prescription.files || prescription.files.length === 0) && (
              <div className="text-center py-4 text-black text-sm">
                No medicines or files attached to this prescription.
              </div>
            )}
          </div>
        ))}
      </div>
    )}
  </div>
)}
              {/* Add Prescription Tab */}
              {activeTab === "Add Prescription" && canCreatePrescription && (
                <div className="rounded-3xl border border-slate-100 bg-white/90 p-6 shadow-lg shadow-indigo-100/30 backdrop-blur">
                  <h2 className="text-lg font-semibold text-black">
                    Add prescription
                  </h2>
                  <p className="mt-1 text-sm text-black">
                    Create a prescription for this appointment. Attach images if needed.
                  </p>

                  {/* Form status messages */}
                  {formError && (
                    <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-amber-600" />
                        <span className="text-xs text-amber-700">{formError}</span>
                      </div>
                    </div>
                  )}
                  {formSuccess && (
                    <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span className="text-xs text-emerald-700">{formSuccess}</span>
                      </div>
                    </div>
                  )}

                  {/* Upload progress */}
                  {uploading && (
                    <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Clock className="h-4 w-4 animate-spin text-blue-600" />
                        <div className="flex-1">
                          <div className="flex justify-between text-xs text-blue-700">
                            <span>Uploading files...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full rounded-full bg-blue-200">
                            <div 
                              className="h-full rounded-full bg-blue-600 transition-all duration-300"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <form
                    className="mt-5 space-y-5"
                    onSubmit={handleCreatePrescription}
                  >
                    {/* Header fields */}
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="md:col-span-2">
                        <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
                          Diagnosis
                        </label>
                        <textarea
                          name="diagnosis"
                          value={prescForm.diagnosis}
                          onChange={handleHeaderChange}
                          rows={2}
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                          placeholder="e.g., Pulpitis, caries in molar"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
                          Patient summary
                        </label>
                        <textarea
                          name="patientSummary"
                          value={prescForm.patientSummary}
                          onChange={handleHeaderChange}
                          rows={2}
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                          placeholder="Clinical findings / summary"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
                          Advice
                        </label>
                        <textarea
                          name="advice"
                          value={prescForm.advice}
                          onChange={handleHeaderChange}
                          rows={2}
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                          placeholder="After-care instructions"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
                          Follow-up date
                        </label>
                        <input
                          type="date"
                          name="followUpDate"
                          value={prescForm.followUpDate}
                          onChange={handleHeaderChange}
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
                          Appointment status
                        </label>
                        <select
                          name="appointmentStatus"
                          value={prescForm.appointmentStatus}
                          onChange={handleHeaderChange}
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                        >
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="no_show">No Show</option>
                          <option value="rescheduled">Rescheduled</option>
                        </select>
                      </div>
                    </div>

           
<div className="mt-4 space-y-4">
  {/* Header Row */}
  <div className="flex items-center justify-between">
    <h3 className="text-sm font-semibold text-black">Medicines</h3>
    <button
      type="button"
      onClick={addItem}
      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-black hover:border-slate-300 hover:text-black"
    >
      <Plus className="h-3 w-3" /> Add item
    </button>
  </div>

  {/* Medicine Items */}
  {prescForm.items.map((it, idx) => (
    <div
      key={idx}
      className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
    >
      {/* One line layout using flex */}
      <div className="flex flex-wrap items-end gap-4">
        {/* Medicine Name */}
        <div className="flex flex-col w-48">
          <label className="mb-1 text-xs font-medium uppercase tracking-widest text-black">
            Medicine name 
          </label>
          <input
            type="text"
            value={it.medicineName}
            onChange={(e) => handleMedicineNameChange(idx, e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-black focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
            placeholder="Medicine Name"
           
          />
        </div>

        {/* Dosage */}
        <div className="flex flex-col w-36">
          <label className="mb-1 text-xs font-medium uppercase tracking-widest text-black">
            Dosage
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              step="0.25"
              value={it.dosageAmount}
              onChange={(e) => updateItem(idx, "dosageAmount", e.target.value)}
              className="w-1/2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-black focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
              placeholder="1"
            />
            <select
              value={it.dosageUnit}
              onChange={(e) => updateItem(idx, "dosageUnit", e.target.value)}
              className="w-1/2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-black focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
            >
              <option value="mg">mg</option>
              <option value="g">g</option>
              <option value="mcg">mcg</option>
              <option value="ml">ml</option>
              <option value="tablet">tablet</option>
              <option value="capsule">capsule</option>
            </select>
          </div>
        </div>

        {/* Frequency */}
        <div className="flex flex-col w-40">
          <label className="mb-1 text-xs font-medium uppercase tracking-widest text-black">
            Frequency 
          </label>
          <input
            type="text"
            value={it.frequency}
            onChange={(e) => updateItem(idx, "frequency", e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-black focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
            placeholder="1-0-1 / BID / TID"
           
          />
        </div>

        {/* Duration */}
        <div className="flex flex-col w-36">
          <label className="mb-1 text-xs font-medium uppercase tracking-widest text-black">
            Duration
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              value={it.durationValue}
              onChange={(e) => updateItem(idx, "durationValue", e.target.value)}
              className="w-1/2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-black focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
              placeholder="5"
            />
            <select
              value={it.durationUnit}
              onChange={(e) => updateItem(idx, "durationUnit", e.target.value)}
              className="w-1/2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-black focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
            >
              <option value="days">days</option>
              <option value="weeks">weeks</option>
              <option value="months">months</option>
            </select>
          </div>
        </div>

        {/* Quantity */}
        <div className="flex flex-col w-28">
          <label className="mb-1 text-xs font-medium uppercase tracking-widest text-black">
            Qty
          </label>
          <input
            type="number"
            min="0"
            value={it.quantity}
            onChange={(e) => updateItem(idx, "quantity", e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-black focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
            placeholder="10"
          />
        </div>

        {/* Instructions */}
        <div className="flex flex-col w-64">
          <label className="mb-1 text-xs font-medium uppercase tracking-widest text-black">
            Instructions
          </label>
          <input
            type="text"
            value={it.instructions}
            onChange={(e) => updateItem(idx, "instructions", e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-black focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
            placeholder="e.g., after food"
          />
        </div>

        {/* Remove Button */}
        <div className="flex items-end">
          {prescForm.items.length > 1 && (
            <button
              type="button"
              onClick={() => removeItem(idx)}
              className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-600 hover:border-rose-300 hover:bg-rose-100"
            >
              <Trash2 className="h-3 w-3" />
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  ))}
</div>

                    {/* File Upload */}
                    <div className="mt-4">
                      <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-black">
                        Attach up to 3 images or PDFs (optional)
                      </label>
                      <input
                        type="file"
                        multiple
                        accept="image/*,.pdf"
                        onChange={handleFilesChange}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-black shadow-inner file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-indigo-600 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                      />
                      
                      {/* File preview */}
                      {files.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-3">
                          {files.map((file, index) => (
                            <div key={index} className="relative">
                              {file.type.startsWith('image/') ? (
                                <img
                                  src={URL.createObjectURL(file)}
                                  alt={`Preview ${index + 1}`}
                                  className="h-24 w-24 rounded-xl border border-slate-200 object-cover"
                                />
                              ) : (
                                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
                                  <FileText className="h-8 w-8 text-black" />
                                  <span className="mt-1 text-xs text-black">PDF</span>
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() => removeFile(index)}
                                className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1 text-white shadow hover:bg-rose-600"
                                aria-label={`Remove ${file.name}`}
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                              <div className="mt-1 max-w-24 truncate text-xs text-black">
                                {file.name}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Submit button */}
                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={creating || uploading}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:from-blue-400 hover:to-purple-700 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {creating ? (
                          <>
                            <Clock className="h-4 w-4 animate-spin" /> 
                            Creating...
                          </>
                        ) : uploading ? (
                          <>
                            <Clock className="h-4 w-4 animate-spin" />
                            Uploading... ({uploadProgress}%)
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4" /> 
                            Save prescription
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Screen reader announcements */}
              {(creating || uploading) && (
                <div className="sr-only" aria-live="polite" aria-atomic="true">
                  {creating && "Creating prescription, please wait..."}
                  {uploading && `Uploading files, ${uploadProgress}% complete`}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
