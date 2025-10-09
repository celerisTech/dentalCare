import { NextResponse } from "next/server";
import { query } from "../../config/db";

export async function GET(_request, { params }) {
  try {
    const { id: idParam } = await params;
    const id = Number.parseInt(idParam, 10);
    if (!id || Number.isNaN(id)) {
      return NextResponse.json({ message: "Invalid appointment id" }, { status: 400 });
    }

    // Fetch appointment with joined patient and doctor details
    const [rows] = await query(
      `SELECT
         a.appointment_id AS appointmentId,
         a.patient_id AS patientId,
         a.doctor_id AS doctorId,
         a.appointment_start AS appointmentStart,
         a.appointment_end AS appointmentEnd,
         a.appointment_type AS appointmentType,
         a.status,
         a.notes,
         a.created_at AS createdAt,
         a.updated_at AS updatedAt,
         u.full_name AS patientFullName,
         u.email AS patientEmail,
         u.phone AS patientPhone,
         d.first_name AS doctorFirstName,
         d.last_name AS doctorLastName,
         d.specialization AS doctorSpecialization
       FROM dental_patient_appointments a
       LEFT JOIN dental_users u ON a.patient_id = u.user_id
       LEFT JOIN dental_doctors d ON a.doctor_id = d.doctor_id
       WHERE a.appointment_id = ?
       LIMIT 1`,
      [id]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json({ message: "Appointment not found" }, { status: 404 });
    }

    const appointment = rows[0];

    // Patient appointment history (excluding this appointment)
    let history = [];
    if (appointment.patientId) {
      const [hist] = await query(
        `SELECT
           a.appointment_id AS appointmentId,
           a.appointment_start AS appointmentStart,
           a.appointment_type AS appointmentType,
           a.status,
           d.first_name AS doctorFirstName,
           d.last_name AS doctorLastName
         FROM dental_patient_appointments a
         LEFT JOIN dental_doctors d ON a.doctor_id = d.doctor_id
         WHERE a.patient_id = ? AND a.appointment_id <> ?
         ORDER BY a.appointment_start DESC
         LIMIT 20`,
        [appointment.patientId, id]
      );
      history = hist;
    }

    return NextResponse.json({ appointment, history }, { status: 200 });
  } catch (error) {
    console.error("GET /api/appointments/[id] error:", error);
    return NextResponse.json({ message: "Failed to load appointment" }, { status: 500 });
  }
}
