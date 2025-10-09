"use client";

import React, { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { format } from "date-fns";
import {
  CalendarCheck,
  CalendarPlus,
  Clock,
  Loader2,
  NotebookPen,
  Search,
  User2,
  X,
} from "lucide-react";
import Link from "next/link";
import Header from "../components/Header";
import useAuthStore from "../store/authStore";

const statusClasses = {
  scheduled: "bg-blue-50 text-blue-600 border-blue-100",
  completed: "bg-emerald-50 text-emerald-600 border-emerald-100",
  cancelled: "bg-rose-50 text-rose-600 border-rose-100",
  rescheduled: "bg-amber-50 text-amber-600 border-amber-100",
  no_show: "bg-gray-100 text-gray-600 border-gray-200",
};

const typeLabels = {
  consultation: "Consultation",
  follow_up: "Follow-up",
  procedure: "Procedure",
  emergency: "Emergency",
};

const INITIAL_FORM_VALUES = {
  date: "",
  time: "",
  appointmentType: "consultation",
  doctorId: "",
  notes: "",
};

const WORKDAY_START_HOUR = 9;
const WORKDAY_END_HOUR = 18;
const SLOT_INTERVAL_MINUTES = 15;

function parseDate(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "string") {
    const normalized = value.includes(" ") ? value.replace(" ", "T") : value;
    const date = new Date(normalized);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

function formatDateTime(datetime) {
  const date = parseDate(datetime);
  if (!date) {
    return datetime || "—";
  }
  return format(date, "dd MMM yyyy • hh:mm a");
}

function combineDateAndTime(date, time) {
  if (!date || !time) return null;
  const trimmedTime = time.trim();
  const normalizedTime = trimmedTime.length === 5 ? `${trimmedTime}:00` : trimmedTime;
  return `${date}T${normalizedTime}`;
}

function toSlotIso(dateInput) {
  const date = parseDate(dateInput);
  if (!date) return null;
  return date.toISOString().slice(0, 16);
}

function makeSlotKey(doctorId, dateInput) {
  const slotIso = toSlotIso(dateInput);
  if (!doctorId || !slotIso) return null;
  return `${doctorId}-${slotIso}`;
}

function generateTimeSlots(dateString) {
  if (!dateString) return [];

  const slots = [];
  const start = new Date(
    `${dateString}T${String(WORKDAY_START_HOUR).padStart(2, "0")}:00:00`
  );
  const end = new Date(
    `${dateString}T${String(WORKDAY_END_HOUR).padStart(2, "0")}:00:00`
  );

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return [];
  }

  let pointer = new Date(start);
  while (pointer < end) {
    slots.push({
      value: format(pointer, "HH:mm"),
      label: format(pointer, "hh:mm a"),
    });
    pointer = new Date(pointer.getTime() + SLOT_INTERVAL_MINUTES * 60000);
  }

  return slots;
}

function todayIsoDate() {
  return format(new Date(), "yyyy-MM-dd");
}

function isSlotBeforeNow(date, time) {
  const combined = combineDateAndTime(date, time);
  const slotDate = parseDate(combined);
  if (!slotDate) return false;
  return slotDate.getTime() < Date.now();
}

export default function AppointmentsPage() {
  const { user } = useAuthStore((state) => ({ user: state.user }));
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

  const role = user?.role ?? "patient";
  const userId = user?.userId ?? null;

  const timeSlots = useMemo(() => generateTimeSlots(formValues.date), [formValues.date]);
  const selectedDoctorId = formValues.doctorId ? Number(formValues.doctorId) : null;
  const selectedDateTime = combineDateAndTime(formValues.date, formValues.time);
  const selectedSlotKey =
    selectedDoctorId && selectedDateTime ? makeSlotKey(selectedDoctorId, selectedDateTime) : null;
  const selectedDoctorBusy = selectedSlotKey ? !!doctorAvailability[selectedSlotKey] : false;
  const selectedDoctor = selectedDoctorId
    ? doctors.find((doctor) => Number(doctor.doctorId) === selectedDoctorId)
    : null;

  const disabledTimeSlots = useMemo(() => {
    if (!formValues.date) return new Set();
    const blocked = new Set();
    generateTimeSlots(formValues.date).forEach((slot) => {
      if (isSlotBeforeNow(formValues.date, slot.value)) {
        blocked.add(slot.value);
        return;
      }

      if (selectedDoctorId) {
        const key = makeSlotKey(selectedDoctorId, combineDateAndTime(formValues.date, slot.value));
        if (key && doctorAvailability[key]) {
          blocked.add(slot.value);
        }
      }
    });
    return blocked;
  }, [doctorAvailability, formValues.date, selectedDoctorId]);

  const loadAppointments = useCallback(async () => {
    if (!userId) return;

    try {
      setLoading(true);
      const params = new URLSearchParams();

      if (role === "patient") {
        params.append("patientId", userId);
      } else if (role === "doctor") {
        params.append("doctorId", userId);
      }

      const response = await fetch(`/api/appointments?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Failed to load appointments");
      }

      setAppointments(data?.appointments ?? []);
    } catch (err) {
      setError(err.message || "Unable to fetch appointments");
    } finally {
      setLoading(false);
    }
  }, [role, userId]);

  const loadDoctors = useCallback(async () => {
    if (role !== "patient") return;

    try {
      setLoadingDoctors(true);
      const response = await fetch("/api/doctors");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Failed to load doctors");
      }

      setDoctors(data?.doctors ?? []);
    } catch (err) {
      setError((prev) => prev || err.message || "Unable to load doctors");
    } finally {
      setLoadingDoctors(false);
    }
  }, [role]);

  useEffect(() => {
    loadAppointments();
    loadDoctors();
  }, [loadAppointments, loadDoctors]);

  useEffect(() => {
    const map = {};
    appointments.forEach((appointment) => {
      if (
        !appointment.doctorId ||
        !appointment.appointmentStart ||
        ["cancelled", "no_show"].includes((appointment.status || "").toLowerCase())
      ) {
        return;
      }
      const key = makeSlotKey(appointment.doctorId, appointment.appointmentStart);
      if (key) {
        map[key] = true;
      }
    });
    setDoctorAvailability(map);
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const searchTerm = filters.search.toLowerCase();
    const statusFilter = filters.status.toLowerCase();

    return appointments.filter((appointment) => {
      const matchesStatus = statusFilter
        ? appointment.status.toLowerCase() === statusFilter
        : true;

      const matchesSearch = searchTerm
        ? [
            appointment.patientName,
            appointment.doctorFirstName,
            appointment.doctorLastName,
            appointment.notes,
          ]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(searchTerm))
        : true;

      return matchesStatus && matchesSearch;
    });
  }, [appointments, filters]);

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
    setFormValues((prev) => ({
      ...INITIAL_FORM_VALUES,
      date: prev.date || todayIsoDate(),
    }));
    setFormOpen(true);
  };

  const handleCreateAppointment = (event) => {
    event.preventDefault();

    startTransition(async () => {
      try {
        setCreating(true);
        setError("");
        setFormError("");

        if (!userId) {
          throw new Error("You need to be signed in to create appointments.");
        }

        if (!formValues.date || !formValues.time) {
          setFormError("Select a date and time for your appointment.");
          return;
        }

        if (!selectedDoctorId) {
          setFormError("Please choose an available doctor.");
          return;
        }

        if (selectedDoctorBusy) {
          setFormError("Selected doctor is unavailable for this slot.");
          return;
        }

        const appointmentStart = combineDateAndTime(formValues.date, formValues.time);

        if (!appointmentStart) {
          setFormError("Invalid appointment time selected.");
          return;
        }

        const payload = {
          patientId: userId,
          doctorId: selectedDoctorId,
          appointmentStart,
          appointmentType: formValues.appointmentType,
          notes: formValues.notes || null,
        };

        const response = await fetch("/api/appointments", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || "Failed to create appointment");
        }

        setFormOpen(false);
        setFormValues({ ...INITIAL_FORM_VALUES, date: todayIsoDate() });

        await loadAppointments();
      } catch (err) {
        const message = err.message || "Unable to create appointment";
        if (message.includes("doctor")) {
          setFormError(message);
        } else {
          setError(message);
        }
      } finally {
        setCreating(false);
      }
    });
  };

  const upcoming = filteredAppointments.filter(
    (appointment) => appointment.status === "scheduled"
  );

  const past = filteredAppointments.filter(
    (appointment) => appointment.status !== "scheduled"
  );

  return (
    <div>
      <Header />
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-slate-400 shadow-sm">
                <CalendarCheck className="h-4 w-4" /> Your Appointments
              </span>
              <h1 className="mt-6 text-3xl font-semibold text-slate-900">
                Manage your visits
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                View upcoming sessions, review past treatments, and schedule new appointments.
              </p>
            </div>

            {role === "patient" && (
              <button
                type="button"
                onClick={handleOpenForm}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:from-blue-400 hover:to-purple-700"
              >
                <CalendarPlus className="h-4 w-4" /> Book new appointment
              </button>
            )}
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-100 bg-white/85 p-6 shadow-lg shadow-indigo-100/30 backdrop-blur md:col-span-2">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-500 shadow-inner">
                  <Search className="h-4 w-4" />
                  <input
                    type="search"
                    name="search"
                    value={filters.search}
                    onChange={handleFilterChange}
                    placeholder="Search by patient, doctor, or notes"
                    className="w-full bg-transparent text-sm text-slate-600 focus:outline-none"
                  />
                </div>
                <select
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                  className="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none md:w-auto"
                >
                  <option value="">All statuses</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="rescheduled">Rescheduled</option>
                  <option value="no_show">No show</option>
                </select>
              </div>

              <div className="mt-6 divide-y divide-slate-100">
                {loading ? (
                  <div className="flex items-center justify-center py-12 text-slate-400">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span className="ml-2 text-sm">Loading appointments...</span>
                  </div>
                ) : filteredAppointments.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-12 text-center text-sm text-slate-400">
                    No appointments found.
                  </div>
                ) : (
                  filteredAppointments.map((appointment) => (
                    <div key={appointment.appointmentId} className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${statusClasses[appointment.status] || "bg-slate-100 text-slate-600 border-slate-200"}`}>
                            <Clock className="h-3 w-3" />
                            {typeLabels[appointment.appointmentType] ?? "Appointment"}
                          </span>
                          <span className="text-sm text-slate-400">
                            {formatDateTime(appointment.appointmentStart)}
                          </span>
                        </div>
                        <div className="mt-3 text-sm text-slate-600">
                          <div className="font-semibold text-slate-900">
                            {role === "doctor"
                              ? `${appointment.patientName ?? "Patient"}`
                              : `${appointment.doctorFirstName ?? "Doctor"} ${appointment.doctorLastName ?? ""}`}
                          </div>
                          {appointment.notes && (
                            <p className="mt-1 text-xs text-slate-500">
                              <NotebookPen className="mr-1 inline h-3 w-3" />
                              {appointment.notes}
                            </p>
                          )}
                        </div>
                      </div>
                      <Link
                        href={`/appointments/${appointment.appointmentId}`}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        View details
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-100 bg-white/85 p-6 shadow-lg shadow-indigo-100/30 backdrop-blur">
              <h2 className="text-lg font-semibold text-slate-900">At a glance</h2>
              <p className="mt-2 text-sm text-slate-500">
                Track your upcoming visits and follow-ups in real time.
              </p>
              <div className="mt-6 space-y-5">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-5 py-4">
                  <p className="text-xs font-medium uppercase tracking-widest text-slate-400">Upcoming</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{upcoming.length}</p>
                  <p className="mt-1 text-xs text-slate-500">Scheduled sessions</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-5 py-4">
                  <p className="text-xs font-medium uppercase tracking-widest text-slate-400">History</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{past.length}</p>
                  <p className="mt-1 text-xs text-slate-500">Completed & other statuses</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-5 py-4">
                  <p className="text-xs font-medium uppercase tracking-widest text-slate-400">Primary contact</p>
                  <p className="mt-2 text-sm font-medium text-slate-900 flex items-center gap-2">
                    <User2 className="h-4 w-4 text-indigo-500" />
                    {role === "doctor"
                      ? `${user?.fullName ?? "Doctor"}`
                      : `${user?.fullName ?? "Patient"}`}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <p className="mt-6 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-600">
              {error}
            </p>
          )}
        </div>
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur">
          <div className="w-full max-w-lg rounded-3xl border border-slate-100 bg-white p-8 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Book appointment</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Complete the details below to schedule your visit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="text-slate-400 transition hover:text-slate-600"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form className="mt-6 space-y-5" onSubmit={handleCreateAppointment}>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500" htmlFor="date">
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
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500" htmlFor="time">
                    Time slot
                  </label>
                  <select
                    id="time"
                    name="time"
                    value={formValues.time}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                  >
                    <option value="" disabled>
                      {formValues.date ? "Select your preferred time" : "Choose a date first"}
                    </option>
                    {timeSlots.map((slot) => (
                      <option key={slot.value} value={slot.value} disabled={disabledTimeSlots.has(slot.value)}>
                        {slot.label}
                        {disabledTimeSlots.has(slot.value) && " (Unavailable)"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500" htmlFor="doctorId">
                  Preferred doctor
                </label>
                <select
                  id="doctorId"
                  name="doctorId"
                  value={formValues.doctorId}
                  onChange={handleFormChange}
                  required
                  disabled={loadingDoctors}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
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
                  <p className={`mt-2 text-xs ${selectedDoctorBusy ? "text-rose-500" : "text-emerald-600"}`}>
                    {selectedDoctorBusy
                      ? "Doctor unavailable. Choose another time or doctor."
                      : "Doctor available for the selected slot."}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500" htmlFor="appointmentType">
                  Appointment type
                </label>
                <select
                  id="appointmentType"
                  name="appointmentType"
                  value={formValues.appointmentType}
                  onChange={handleFormChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                >
                  <option value="consultation">Consultation</option>
                  <option value="follow_up">Follow-up</option>
                  <option value="procedure">Procedure</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500" htmlFor="notes">
                  Notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formValues.notes}
                  onChange={handleFormChange}
                  rows={4}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                  placeholder="Describe symptoms, preferences, or questions"
                />
              </div>

              {formError && (
                <p className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs text-amber-600">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={creating || isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:from-blue-400 hover:to-purple-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {creating || isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Booking...
                  </>
                ) : (
                  <>
                    <CalendarPlus className="h-4 w-4" />
                    Confirm appointment
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
