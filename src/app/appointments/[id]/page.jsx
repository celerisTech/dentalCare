"use client";

import React, { useEffect, useState } from "react";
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
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [files, setFiles] = useState([]);
  const [activeTab, setActiveTab] = useState("Details");
  const [prescForm, setPrescForm] = useState({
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
  });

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
    setPrescForm((prev) => ({ ...prev, [name]: value }));
  };

  const addItem = () => {
    setPrescForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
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
    }));
  };

  const removeItem = (index) => {
    setPrescForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const updateItemField = (index, name, value) => {
    setPrescForm((prev) => ({
      ...prev,
      items: prev.items.map((it, i) =>
        i === index ? { ...it, [name]: value } : it
      ),
    }));
  };

  const handleFilesChange = (e) => {
    const fl = Array.from(e.target.files || []);
    setFiles(fl);
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    try {
      setCreating(true);
      setFormSuccess("");
      setFormError("");

      if (!appointment) throw new Error("Missing appointment context");
      if (appointment.status !== "Scheduled") {
        throw new Error(
          "Prescription can only be created for scheduled appointments"
        );
      }

      const items = (prescForm.items || [])
        .filter((it) => it.medicineName?.trim() && it.frequency?.trim())
        .map((it) => ({
          ...it,
          dosageAmount: it.dosageAmount ? Number(it.dosageAmount) : null,
          durationValue: it.durationValue ? Number(it.durationValue) : null,
          quantity: it.quantity ? Number(it.quantity) : null,
          refills: it.refills ? Number(it.refills) : 0,
        }));


      const payload = {
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        appointmentId: appointment.appointmentId,
        diagnosis: prescForm.diagnosis?.trim() || null,
        patientSummary: prescForm.patientSummary?.trim() || null,
        advice: prescForm.advice?.trim() || null,
        followUpDate: prescForm.followUpDate || null,
        status: "issued",
        appointmentStatus: prescForm.appointmentStatus || "Completed",
        items,
      };

      const res = await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(
          data?.message || `Failed to create prescription: ${res.status}`
        );

      const prescriptionId = data.prescriptionId;

      if (files.length > 0 && prescriptionId) {
        const form = new FormData();
        form.append("prescriptionId", String(prescriptionId));
        files.forEach((f) => form.append("files", f));
        const up = await fetch("/api/uploads/prescriptions", {
          method: "POST",
          body: form,
        });
        if (!up.ok) {
          // Do not block success on upload failure; show info
          console.warn("Upload failed", await up.text());
        }
      }

      setFormSuccess("Prescription created successfully.");
      setPrescForm((prev) => ({
        ...prev,
        items: prev.items.slice(0, 1).map(() => ({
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
        })),
        diagnosis: "",
        patientSummary: "",
        advice: "",
        followUpDate: "",
        appointmentStatus: "Completed",
      }));
      setFiles([]);
      // Update local appointment status to selected value (API also updates DB)
      setAppointment((prev) => (prev ? { ...prev, status: prescForm.appointmentStatus || "Completed" } : prev));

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
      } catch {}
      setActiveTab("Patient History");
    } catch (err) {
      setFormError(err.message || "Failed to create prescription");
    } finally {
      setCreating(false);
    }
  };

  const tabs = [
    "Details",
    "Patient History",
    ...((user?.role === "admin" || user?.role === "doctor") &&
    appointment?.status === "Scheduled"
      ? ["Add Prescription"]
      : []),
  ];

  return (
    <div>
      <Header />
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
        <div className="mx-auto max-w-4xl px-4 py-10">
          <div className="mb-6">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Link>
          </div>

          <h1 className="text-2xl font-semibold text-slate-900">
            Appointment details
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View patient info and appointment history.
          </p>

          <div className="mt-5 inline-flex gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                  activeTab === tab
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                aria-pressed={activeTab === tab}
              >
                {tab}
              </button>
            ))}
          </div>

          {loading && (
            <div className="mt-8 flex items-center gap-2 text-slate-400">
              <Clock className="h-5 w-5 animate-spin" />
              <span className="text-sm">Loading...</span>
            </div>
          )}

          {error && (
            <p className="mt-6 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-600">
              {error}
            </p>
          )}

          {!loading && !error && appointment && (
            <div className="mt-8 space-y-6">
              {/* Overview */}
              {activeTab === "Details" && (
                <div className="rounded-3xl border border-slate-100 bg-white/90 p-6 shadow-lg shadow-indigo-100/30 backdrop-blur">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                            STATUS_CLASSES[appointment.status] ||
                            "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          <CalendarCheck className="h-3 w-3" />
                          {String(appointment.status || "").replace("_", " ")}
                        </span>
                        <span className="text-sm text-slate-400">
                          {formatDateTime(appointment.appointmentStart)}
                        </span>
                      </div>
                      <div className="text-sm text-slate-600">
                        <div className="font-semibold text-slate-900">
                          Doctor: {appointment.doctorFirstName ?? "Doctor"}{" "}
                          {appointment.doctorLastName ?? ""}
                        </div>
                        {appointment.notes && (
                          <p className="mt-1 text-xs text-slate-500">
                            <NotebookPen className="mr-1 inline h-3 w-3" />
                            {appointment.notes}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-5 py-4 min-w-[240px]">
                      <p className="text-xs font-medium uppercase tracking-widest text-slate-400">
                        Patient
                      </p>
                      <div className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-900">
                        <User2 className="h-4 w-4 text-indigo-500" />
                        {appointment.patientFullName ?? "Patient"}
                      </div>
                      {appointment.patientEmail && (
                        <p className="mt-1 text-xs text-slate-500">
                          {appointment.patientEmail}
                        </p>
                      )}
                      {appointment.patientPhone && (
                        <p className="mt-1 text-xs text-slate-500">
                          {appointment.patientPhone}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "Patient History" && (
                <div className="rounded-3xl border border-slate-100 bg-white/90 p-6 shadow-lg shadow-indigo-100/30 backdrop-blur">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Prescription history
                  </h2>
                  {loadingPresc ? (
                    <div className="mt-3 flex items-center gap-2 text-slate-400">
                      <Clock className="h-4 w-4 animate-spin" />
                      <span className="text-sm">Loading prescriptions...</span>
                    </div>
                  ) : prescriptions.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">
                      No prescriptions found for this patient.
                    </p>
                  ) : (
                    <div className="mt-4 divide-y divide-slate-100">
                      {prescriptions.map((p) => (
                        <div key={p.prescriptionId} className="py-4">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                              <span
                                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                                  STATUS_CLASSES[p.status] ||
                                  "bg-slate-100 text-slate-600 border-slate-200"
                                }`}
                              >
                                <CalendarCheck className="h-3 w-3" />
                                {String(p.status || "").replace("_", " ")}
                              </span>
                              <span className="text-sm text-slate-400">
                                {formatDateTime(p.createdAt)}
                              </span>
                            </div>
                            <div className="text-sm text-slate-600">
                              {p.doctorFirstName ?? "Doctor"}{" "}
                              {p.doctorLastName ?? ""}
                            </div>
                          </div>
                          {(p.diagnosis || p.patientSummary) && (
                            <p className="mt-2 text-xs text-slate-500">
                              <NotebookPen className="mr-1 inline h-3 w-3" />
                              {[p.diagnosis, p.patientSummary]
                                .filter(Boolean)
                                .join(" • ")}
                            </p>
                          )}
                          {Array.isArray(p.items) && p.items.length > 0 && (
                            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
                              {p.items.map((it) => (
                                <li key={it.itemId}>
                                  <span className="font-medium">
                                    {it.medicineName}
                                  </span>
                                  {it.strength ? `, ${it.strength}` : ""}
                                  {it.frequency ? ` • ${it.frequency}` : ""}
                                  {it.durationValue
                                    ? ` • ${it.durationValue} ${it.durationUnit}`
                                    : ""}
                                </li>
                              ))}
                            </ul>
                          )}
                          {Array.isArray(p.files) && p.files.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {p.files.map((f) => (
                                <a
                                  key={f.fileId}
                                  href={f.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:border-slate-300"
                                >
                                  View file
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "Add Prescription" &&
                (user?.role === "admin" || user?.role === "doctor") &&
                appointment?.status === "Scheduled" && (
                  <div className="rounded-3xl border border-slate-100 bg-white/90 p-6 shadow-lg shadow-indigo-100/30 backdrop-blur">
                    <h2 className="text-lg font-semibold text-slate-900">
                      Add prescription
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Create a prescription for this appointment. Attach images
                      if needed.
                    </p>

                    {formError && (
                      <p className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs text-amber-700">
                        {formError}
                      </p>
                    )}
                    {formSuccess && (
                      <p className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
                        {formSuccess}
                      </p>
                    )}

                    <form
                      className="mt-5 space-y-5"
                      onSubmit={handleCreatePrescription}
                    >
                      {/* Header fields */}
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="md:col-span-2">
                          <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                            Diagnosis
                          </label>
                          <textarea
                            name="diagnosis"
                            value={prescForm.diagnosis}
                            onChange={handleHeaderChange}
                            rows={2}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                            placeholder="e.g., Pulpitis, caries in molar"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                            Patient summary
                          </label>
                          <textarea
                            name="patientSummary"
                            value={prescForm.patientSummary}
                            onChange={handleHeaderChange}
                            rows={2}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                            placeholder="Clinical findings / summary"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                            Advice
                          </label>
                          <textarea
                            name="advice"
                            value={prescForm.advice}
                            onChange={handleHeaderChange}
                            rows={2}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                            placeholder="After-care instructions"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                            Follow-up date
                          </label>
                          <input
                            type="date"
                            name="followUpDate"
                            value={prescForm.followUpDate}
                            onChange={handleHeaderChange}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                            Appointment status
                          </label>
                          <select
                            name="appointmentStatus"
                            value={prescForm.appointmentStatus}
                            onChange={handleHeaderChange}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                          >
                            <option value="scheduled">scheduled</option>
                            <option value="completed">completed</option>
                            <option value="cancelled">cancelled</option>
                            <option value="no_show">no_show</option>
                            <option value="rescheduled">rescheduled</option>
                          </select>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="mt-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-slate-900">
                            Medicines
                          </h3>
                          <button
                            type="button"
                            onClick={addItem}
                            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:border-slate-300"
                          >
                            <Plus className="h-3 w-3" /> Add item
                          </button>
                        </div>

                        {prescForm.items.map((it, idx) => (
                          <div
                            key={idx}
                            className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                          >
                            <div className="grid gap-3 md:grid-cols-4">
                              <div className="md:col-span-2">
                                <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                                  Medicine name *
                                </label>
                                <input
                                  type="text"
                                  value={it.medicineName}
                                  onChange={(e) =>
                                    updateItemField(
                                      idx,
                                      "medicineName",
                                      e.target.value
                                    )
                                  }
                                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                                  placeholder="Medicine Name"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                                  Strength
                                </label>
                                <input
                                  type="text"
                                  value={it.strength}
                                  onChange={(e) =>
                                    updateItemField(
                                      idx,
                                      "strength",
                                      e.target.value
                                    )
                                  }
                                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                                  placeholder="500 mg"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                                  Form
                                </label>
                                <select
                                  value={it.form}
                                  onChange={(e) =>
                                    updateItemField(idx, "form", e.target.value)
                                  }
                                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                                >
                                  <option value="tablet">Tablet</option>
                                  <option value="capsule">Capsule</option>
                                  <option value="syrup">Syrup</option>
                                  <option value="ointment">Ointment</option>
                                  <option value="injection">Injection</option>
                                  <option value="drops">Drops</option>
                                  <option value="gel">Gel</option>
                                  <option value="patch">Patch</option>
                                  <option value="other">Other</option>
                                </select>
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                                  Dosage
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                  <input
                                    type="number"
                                    min="0"
                                    step="0.25"
                                    value={it.dosageAmount}
                                    onChange={(e) =>
                                      updateItemField(
                                        idx,
                                        "dosageAmount",
                                        e.target.value
                                      )
                                    }
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                                    placeholder="1"
                                  />
                                  <select
                                    value={it.dosageUnit}
                                    onChange={(e) =>
                                      updateItemField(
                                        idx,
                                        "dosageUnit",
                                        e.target.value
                                      )
                                    }
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                                  >
                                    <option value="mg">mg</option>
                                    <option value="g">g</option>
                                    <option value="mcg">mcg</option>
                                    <option value="ml">ml</option>
                                    <option value="units">units</option>
                                    <option value="tablet">tablet</option>
                                    <option value="capsule">capsule</option>
                                  </select>
                                </div>
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                                  Frequency *
                                </label>
                                <input
                                  type="text"
                                  value={it.frequency}
                                  onChange={(e) =>
                                    updateItemField(
                                      idx,
                                      "frequency",
                                      e.target.value
                                    )
                                  }
                                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                                  placeholder="1-0-1 / BID / TID"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                                  Route
                                </label>
                                <select
                                  value={it.route}
                                  onChange={(e) =>
                                    updateItemField(
                                      idx,
                                      "route",
                                      e.target.value
                                    )
                                  }
                                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                                >
                                  <option value="oral">oral</option>
                                  <option value="topical">topical</option>
                                  <option value="inhalation">inhalation</option>
                                  <option value="ophthalmic">ophthalmic</option>
                                  <option value="otic">otic</option>
                                  <option value="nasal">nasal</option>
                                  <option value="iv">iv</option>
                                  <option value="im">im</option>
                                  <option value="subcutaneous">
                                    subcutaneous
                                  </option>
                                  <option value="other">other</option>
                                </select>
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                                  Duration
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                  <input
                                    type="number"
                                    min="0"
                                    value={it.durationValue}
                                    onChange={(e) =>
                                      updateItemField(
                                        idx,
                                        "durationValue",
                                        e.target.value
                                      )
                                    }
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                                    placeholder="5"
                                  />
                                  <select
                                    value={it.durationUnit}
                                    onChange={(e) =>
                                      updateItemField(
                                        idx,
                                        "durationUnit",
                                        e.target.value
                                      )
                                    }
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                                  >
                                    <option value="days">days</option>
                                    <option value="weeks">weeks</option>
                                    <option value="months">months</option>
                                  </select>
                                </div>
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                                  Qty
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  value={it.quantity}
                                  onChange={(e) =>
                                    updateItemField(
                                      idx,
                                      "quantity",
                                      e.target.value
                                    )
                                  }
                                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                                  placeholder="10"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                                  Refills
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  value={it.refills}
                                  onChange={(e) =>
                                    updateItemField(
                                      idx,
                                      "refills",
                                      e.target.value
                                    )
                                  }
                                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                                  placeholder="0"
                                />
                              </div>
                              <div className="md:col-span-2">
                                <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                                  Instructions
                                </label>
                                <input
                                  type="text"
                                  value={it.instructions}
                                  onChange={(e) =>
                                    updateItemField(
                                      idx,
                                      "instructions",
                                      e.target.value
                                    )
                                  }
                                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 shadow-inner focus:border-indigo-400 focus:outline-none"
                                  placeholder="e.g., after food"
                                />
                              </div>
                            </div>
                            <div className="mt-3 flex justify-end">
                              {prescForm.items.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeItem(idx)}
                                  className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-600 hover:border-rose-300"
                                >
                                  <Trash2 className="h-3 w-3" /> Remove
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Files */}
                      <div className="mt-4">
                        <label className="mb-1 block text-xs font-medium uppercase tracking-widest text-slate-500">
                          Attach images / PDF
                        </label>
                        <input
                          type="file"
                          multiple
                          accept=".jpg,.jpeg,.png,.webp,.pdf"
                          onChange={handleFilesChange}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-inner file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-indigo-600 focus:border-indigo-400 focus:outline-none"
                        />
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={creating}
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:from-blue-400 hover:to-purple-700 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {creating ? (
                            <>
                              <Clock className="h-4 w-4 animate-spin" />{" "}
                              Saving...
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4" /> Save prescription
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
