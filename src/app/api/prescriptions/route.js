import { NextResponse } from "next/server";
import { query } from "../config/db";

function toInt(v) {
  const n = Number.parseInt(v, 10);
  return Number.isNaN(n) ? null : n;
}

function toNullIfEmpty(v) {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s.length ? v : null;
}

function toNumberOrNull(v) {
  if (v === undefined || v === null || String(v).trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function toIntOrZero(v) {
  if (v === undefined || v === null || String(v).trim() === "") return 0;
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : 0;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const appointmentId = toInt(searchParams.get("appointmentId"));
    const patientId = toInt(searchParams.get("patientId"));
    const doctorId = toInt(searchParams.get("doctorId"));

    const where = [];
    const params = [];
    if (appointmentId) {
      where.push("p.appointment_id = ?");
      params.push(appointmentId);
    }
    if (patientId) {
      where.push("p.patient_id = ?");
      params.push(patientId);
    }
    if (doctorId) {
      where.push("p.doctor_id = ?");
      params.push(doctorId);
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

    const [rows] = await query(
      `SELECT
         p.prescription_id   AS prescriptionId,
         p.patient_id        AS patientId,
         p.doctor_id         AS doctorId,
         p.appointment_id    AS appointmentId,
         p.diagnosis,
         p.patient_summary   AS patientSummary,
         p.advice,
         p.follow_up_date    AS followUpDate,
         p.status,
         p.prescription_image_url AS prescriptionImageUrl,
         p.created_at        AS createdAt,
         p.updated_at        AS updatedAt,
         u.full_name         AS patientFullName,
         d.first_name        AS doctorFirstName,
         d.last_name         AS doctorLastName
       FROM dental_prescriptions p
       LEFT JOIN dental_users u ON p.patient_id = u.user_id
       LEFT JOIN dental_doctors d ON p.doctor_id = d.doctor_id
       ${whereSql}
       ORDER BY p.created_at DESC`,
      params
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json({ prescriptions: [] }, { status: 200 });
    }

    const ids = rows.map((r) => r.prescriptionId);
    const placeholders = ids.map(() => "?").join(",");

    const [items] = await query(
      `SELECT
         item_id           AS itemId,
         prescription_id   AS prescriptionId,
         medicine_name     AS medicineName,
         brand_name        AS brandName,
         form,
         strength,
         dosage_amount     AS dosageAmount,
         dosage_unit       AS dosageUnit,
         frequency,
         route,
         duration_value    AS durationValue,
         duration_unit     AS durationUnit,
         quantity,
         refills,
         start_date        AS startDate,
         end_date          AS endDate,
         instructions,
         is_generic        AS isGeneric
       FROM dental_prescription_items
       WHERE prescription_id IN (${placeholders})
       ORDER BY item_id ASC`,
      ids
    );

    const [files] = await query(
      `SELECT
         file_id         AS fileId,
         prescription_id AS prescriptionId,
         file_url        AS fileUrl,
         mime_type       AS mimeType,
         size_bytes      AS sizeBytes,
         created_at      AS createdAt
       FROM dental_prescription_files
       WHERE prescription_id IN (${placeholders})
       ORDER BY file_id ASC`,
      ids
    );

    const itemsByPresc = new Map();
    items.forEach((it) => {
      if (!itemsByPresc.has(it.prescriptionId)) itemsByPresc.set(it.prescriptionId, []);
      itemsByPresc.get(it.prescriptionId).push(it);
    });

    const filesByPresc = new Map();
    files.forEach((f) => {
      if (!filesByPresc.has(f.prescriptionId)) filesByPresc.set(f.prescriptionId, []);
      filesByPresc.get(f.prescriptionId).push(f);
    });

    const result = rows.map((r) => ({
      ...r,
      items: itemsByPresc.get(r.prescriptionId) || [],
      files: filesByPresc.get(r.prescriptionId) || [],
    }));

    return NextResponse.json({ prescriptions: result }, { status: 200 });
  } catch (err) {
    console.error("GET /api/prescriptions error:", err);
    return NextResponse.json({ message: "Failed to load prescriptions" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      patientId,
      doctorId,
      appointmentId,
      diagnosis = null,
      patientSummary = null,
      advice = null,
      followUpDate = null, // 'YYYY-MM-DD'
      status = "issued",
      appointmentStatus = "completed",
      items = [],
    } = body || {};
    if (!patientId || !doctorId || !appointmentId) {
      return NextResponse.json({ message: "patientId, doctorId, appointmentId are required" }, { status: 400 });
    }

    const [insertHeader] = await query(
      `INSERT INTO dental_prescriptions
         (patient_id, doctor_id, appointment_id, diagnosis, patient_summary, advice, follow_up_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        patientId,
        doctorId,
        appointmentId,
        diagnosis,
        patientSummary,
        advice,
        toNullIfEmpty(followUpDate),
        status,
      ]
    );

    const prescriptionId = insertHeader.insertId;

    if (Array.isArray(items) && items.length) {
      for (const item of items) {
        const {
          medicineName,
          brandName = null,
          form = "tablet",
          strength = null,
          dosageAmount = null,
          dosageUnit = "mg",
          frequency,
          route = "oral",
          durationValue = null,
          durationUnit = "days",
          quantity = null,
          refills = 0,
          startDate = null,
          endDate = null,
          instructions = null,
          isGeneric = 1,
        } = item || {};

        if (!medicineName || !frequency) continue;

        await query(
          `INSERT INTO dental_prescription_items
             (prescription_id, medicine_name, brand_name, form, strength, dosage_amount, dosage_unit, frequency, route, duration_value, duration_unit, quantity, refills, start_date, end_date, instructions, is_generic)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            prescriptionId,
            medicineName,
            toNullIfEmpty(brandName),
            form,
            toNullIfEmpty(strength),
            toNumberOrNull(dosageAmount),
            dosageUnit,
            frequency,
            route,
            toNumberOrNull(durationValue),
            durationUnit,
            toNumberOrNull(quantity),
            toIntOrZero(refills),
            toNullIfEmpty(startDate),
            toNullIfEmpty(endDate),
            toNullIfEmpty(instructions),
            isGeneric ? 1 : 0,
          ]
        );

      }
    }

    // Update appointment status based on provided value (validated)
    const allowedStatuses = new Set([
      "scheduled",
      "completed",
      "cancelled",
      "no_show",
      "rescheduled",
    ]);
    const normalizedStatus = (appointmentStatus || "").toString().toLowerCase();
    const finalAppointmentStatus = allowedStatuses.has(normalizedStatus)
      ? normalizedStatus
      : "completed";

    await query(
      `UPDATE dental_patient_appointments
         SET status = ?
       WHERE appointment_id = ?`,
      [finalAppointmentStatus, appointmentId]
    );

    return NextResponse.json({ message: "Prescription created", prescriptionId }, { status: 201 });
  } catch (err) {
    console.error("POST /api/prescriptions error:", err);
    return NextResponse.json({ message: "Failed to create prescription" }, { status: 500 });
  }
}
