// import { NextResponse } from "next/server";
// import { query } from "../config/db";

// function parseInteger(value) {
//   const parsed = Number.parseInt(value, 10);
//   return Number.isNaN(parsed) ? null : parsed;
// }

// function normalizeDateTime(value) {
//   if (!value) return null;
//   // Accept common patterns and normalize to 'YYYY-MM-DD HH:mm:ss' in local time without UTC shift
//   if (typeof value === "string") {
//     const v = value.trim().replace("T", " ");
//     // Matches 'YYYY-MM-DD HH:mm[:ss]'
//     const m = v.match(/^(\d{4}-\d{2}-\d{2})\s(\d{2}):(\d{2})(?::(\d{2}))?$/);
//     if (m) {
//       const [, datePart, hh, mm, ss] = m;
//       const sec = ss ?? "00";
//       return `${datePart} ${hh}:${mm}:${sec}`;
//     }
//   }
//   // Fallback: try Date, but format back to local 'YYYY-MM-DD HH:mm:ss' (not UTC ISO)
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return null;
//   const y = d.getFullYear();
//   const mo = String(d.getMonth() + 1).padStart(2, "0");
//   const da = String(d.getDate()).padStart(2, "0");
//   const h = String(d.getHours()).padStart(2, "0");
//   const mi = String(d.getMinutes()).padStart(2, "0");
//   const s = String(d.getSeconds()).padStart(2, "0");
//   return `${y}-${mo}-${da} ${h}:${mi}:${s}`;
// }

// export async function GET(request) {
//   try {
//     const { searchParams } = new URL(request.url);
//     const patientIdParam = searchParams.get("patientId");
//     const doctorIdParam = searchParams.get("doctorId");
//     const statusParam = searchParams.get("status");

//     const patientId = patientIdParam ? parseInteger(patientIdParam) : null;
//     const doctorId = doctorIdParam ? parseInteger(doctorIdParam) : null;
//     const status = statusParam ? String(statusParam).toLowerCase() : null;

//     const [rows] = await query(
//       `SELECT
//   a.appointment_id AS appointmentId,
//   a.patient_id AS patientId,
//   a.doctor_id AS doctorId,
//   DATE_FORMAT(a.appointment_start, '%Y-%m-%d %H:%i:%s') AS appointmentStart,
//   DATE_FORMAT(a.appointment_end, '%Y-%m-%d %H:%i:%s') AS appointmentEnd,
//   a.appointment_type AS appointmentType,
//   a.status,
//   a.notes,
//   a.created_at AS createdAt,
//   a.updated_at AS updatedAt,
//   u.full_name AS patientName,
//   u.email AS patientEmail,
//   u.phone AS patientPhone,
//   d.first_name AS doctorFirstName,
//   d.last_name AS doctorLastName,
//   d.specialization AS doctorSpecialization
// FROM dental_patient_appointments a
// LEFT JOIN dental_users u ON a.patient_id = u.user_id
// LEFT JOIN dental_doctors d ON a.doctor_id = d.doctor_id
// WHERE (? IS NULL OR a.patient_id = ?)
//   AND (? IS NULL OR a.doctor_id = ?)
//   AND (? IS NULL OR a.status = ?)
// ORDER BY a.appointment_start ASC`,
//       [patientId, patientId, doctorId, doctorId, status, status]
//     );

//     return NextResponse.json({ appointments: rows }, { status: 200 });
//   } catch (error) {
//     console.error("GET /api/appointments error:", error);
//     return NextResponse.json(
//       { message: "Failed to load appointments" },
//       { status: 500 }
//     );
//   }
// }

// function addMinutes(dateString, minutes) {
//   // dateString expected 'YYYY-MM-DD HH:mm[:ss]'
//   if (!dateString) return null;
//   const normalized = normalizeDateTime(dateString);
//   if (!normalized) return null;
//   const m = normalized.match(/^(\d{4}-\d{2}-\d{2})\s(\d{2}):(\d{2}):(\d{2})$/);
//   if (!m) return null;
//   const [, datePart, hh, mm, ss] = m;
//   const d = new Date(`${datePart}T${hh}:${mm}:${ss}`); // local time
//   if (Number.isNaN(d.getTime())) return null;
//   d.setMinutes(d.getMinutes() + minutes);
//   const y = d.getFullYear();
//   const mo = String(d.getMonth() + 1).padStart(2, "0");
//   const da = String(d.getDate()).padStart(2, "0");
//   const h = String(d.getHours()).padStart(2, "0");
//   const mi = String(d.getMinutes()).padStart(2, "0");
//   const s = String(d.getSeconds()).padStart(2, "0");
//   return `${y}-${mo}-${da} ${h}:${mi}:${s}`;
// }

// async function doctorHasConflict({ doctorId, start, end }) {
//   if (!doctorId) {
//     return false;
//   }

//   const [rows] = await query(
//     `SELECT appointment_id
//        FROM dental_patient_appointments
//        WHERE doctor_id = ?
//          AND status NOT IN ('cancelled')
//          AND (
//            appointment_start < ?
//            AND COALESCE(appointment_end, DATE_ADD(appointment_start, INTERVAL 15 MINUTE)) > ?
//          )
//        LIMIT 1`,
//     [doctorId, end, start]
//   );

//   return rows.length > 0;
// }

// export async function POST(request) {
//   try {
//     const body = await request.json();
//     const {
//       patientId,
//       doctorId,
//       appointmentStart,
//       appointmentType = "consultation",
//       status = "scheduled",
//       notes = null,
//     } = body ?? {};

//     if (!patientId || !appointmentStart) {
//       return NextResponse.json(
//         { message: "patientId and appointmentStart are required." },
//         { status: 400 }
//       );
//     }

//     const normalizedStart = normalizeDateTime(appointmentStart);

//     if (!normalizedStart) {
//       return NextResponse.json(
//         { message: "appointmentStart must be a valid datetime." },
//         { status: 400 }
//       );
//     }

//     const normalizedEnd = addMinutes(normalizedStart, 15);

//     if (!normalizedEnd) {
//       return NextResponse.json(
//         { message: "Unable to create default appointment duration." },
//         { status: 400 }
//       );
//     }

//     const doctorIdValue = doctorId ?? null;

//     if (doctorIdValue) {
//       const hasConflict = await doctorHasConflict({
//         doctorId: doctorIdValue,
//         start: normalizedStart,
//         end: normalizedEnd,
//       });

//       if (hasConflict) {
//         return NextResponse.json(
//           { message: "Selected doctor is not available for this time slot." },
//           { status: 409 }
//         );
//       }
//     }

//     const [result] = await query(
//       `INSERT INTO dental_patient_appointments
//          (patient_id, doctor_id, appointment_start, appointment_end, appointment_type, status, notes)
//        VALUES (?, ?, ?, ?, ?, ?, ?)`,
//       [
//         patientId,
//         doctorIdValue,
//         normalizedStart,
//         normalizedEnd,
//         appointmentType,
//         status,
//         notes,
//       ]
//     );

//     return NextResponse.json(
//       {
//         message: "Appointment scheduled successfully",
//         appointmentId: result.insertId,
//       },
//       { status: 201 }
//     );
//   } catch (error) {
//     console.error("POST /api/appointments error:", error);
//     return NextResponse.json(
//       { message: "Failed to create appointment" },
//       { status: 500 }
//     );
//   }
// }

// export async function PATCH(request) {
//   try {
//     const body = await request.json();
//     const {
//       appointmentId,
//       status,
//       appointmentStart,
//       appointmentEnd,
//       notes,
//       doctorId,
//     } = body ?? {};

//     if (!appointmentId) {
//       return NextResponse.json(
//         { message: "appointmentId is required." },
//         { status: 400 }
//       );
//     }

//     const updates = [];
//     const params = [];

//     let normalizedStartForConflict = null;
//     let normalizedEndForConflict = null;
//     let doctorIdForConflict = null;

//     if (status) {
//       updates.push("status = ?");
//       params.push(status);
//     }

//     if (appointmentStart) {
//       const normalizedStart = normalizeDateTime(appointmentStart);
//       if (!normalizedStart) {
//         return NextResponse.json(
//           { message: "appointmentStart must be a valid datetime." },
//           { status: 400 }
//         );
//       }
//       updates.push("appointment_start = ?");
//       params.push(normalizedStart);
//       normalizedStartForConflict = normalizedStart;
//     }

//     if (appointmentEnd) {
//       const normalizedEnd = normalizeDateTime(appointmentEnd);
//       if (!normalizedEnd) {
//         return NextResponse.json(
//           { message: "appointmentEnd must be a valid datetime." },
//           { status: 400 }
//         );
//       }
//       updates.push("appointment_end = ?");
//       params.push(normalizedEnd);
//       normalizedEndForConflict = normalizedEnd;
//     }

//     if (doctorId) {
//       updates.push("doctor_id = ?");
//       params.push(doctorId);
//       doctorIdForConflict = doctorId;
//     }

//     if (typeof notes === "string") {
//       updates.push("notes = ?");
//       params.push(notes);
//     }

//     if (updates.length === 0) {
//       return NextResponse.json(
//         { message: "No valid fields provided to update." },
//         { status: 400 }
//       );
//     }

//     if (normalizedStartForConflict && !normalizedEndForConflict) {
//       normalizedEndForConflict = addMinutes(normalizedStartForConflict, 15);
//     }

//     if (!normalizedStartForConflict && normalizedEndForConflict) {
//       const fallbackStart = addMinutes(normalizedEndForConflict, -15);
//       normalizedStartForConflict = fallbackStart;
//     }

//     if (!doctorIdForConflict && doctorId) {
//       doctorIdForConflict = doctorId;
//     }

//     if (
//       doctorIdForConflict &&
//       normalizedStartForConflict &&
//       normalizedEndForConflict
//     ) {
//       const hasConflict = await doctorHasConflict({
//         doctorId: doctorIdForConflict,
//         start: normalizedStartForConflict,
//         end: normalizedEndForConflict,
//       });

//       if (hasConflict) {
//         return NextResponse.json(
//           { message: "Selected doctor is not available for this time slot." },
//           { status: 409 }
//         );
//       }
//     }

//     params.push(appointmentId);

//     await query(
//       `UPDATE dental_patient_appointments
//          SET ${updates.join(", ")}, updated_at = CURRENT_TIMESTAMP
//        WHERE appointment_id = ?`,
//       params
//     );

//     return NextResponse.json(
//       { message: "Appointment updated successfully" },
//       { status: 200 }
//     );
//   } catch (error) {
//     console.error("PATCH /api/appointments error:", error);
//     return NextResponse.json(
//       { message: "Failed to update appointment" },
//       { status: 500 }
//     );
//   }
// }
import { NextResponse } from "next/server";
import { query } from "../config/db";

function parseInteger(value) {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function normalizeDateTime(value) {
  if (!value) return null;
  // Accept common patterns and normalize to 'YYYY-MM-DD HH:mm:ss' in local time without UTC shift
  if (typeof value === "string") {
    const v = value.trim().replace("T", " ");
    // Matches 'YYYY-MM-DD HH:mm[:ss]'
    const m = v.match(/^(\d{4}-\d{2}-\d{2})\s(\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (m) {
      const [, datePart, hh, mm, ss] = m;
      const sec = ss ?? "00";
      return `${datePart} ${hh}:${mm}:${sec}`;
    }
  }
  // Fallback: try Date, but format back to local 'YYYY-MM-DD HH:mm:ss' (not UTC ISO)
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  const h = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const s = String(d.getSeconds()).padStart(2, "0");
  return `${y}-${mo}-${da} ${h}:${mi}:${s}`;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const patientIdParam = searchParams.get("patientId");
    const doctorIdParam = searchParams.get("doctorId");
    const statusParam = searchParams.get("status");

    const patientId = patientIdParam ? parseInteger(patientIdParam) : null;
    const doctorId = doctorIdParam ? parseInteger(doctorIdParam) : null;
    const status = statusParam ? String(statusParam).toLowerCase() : null;

    const [rows] = await query(
      `SELECT
         a.appointment_id AS appointmentId,
         a.patient_id AS patientId,
         a.doctor_id AS doctorId,
         DATE_FORMAT(a.appointment_start, '%Y-%m-%d %H:%i:%s') AS appointmentStart,
         DATE_FORMAT(a.appointment_end, '%Y-%m-%d %H:%i:%s') AS appointmentEnd,
         a.appointment_type AS appointmentType,
         a.status,
         a.notes,
         a.created_at AS createdAt,
         a.updated_at AS updatedAt,
         u.full_name AS patientName,
         u.email AS patientEmail,
         u.phone AS patientPhone,
         u.image_url AS patientImage,
         u.location AS patientLocation,
         d.first_name AS doctorFirstName,
         d.last_name AS doctorLastName,
         d.specialization AS doctorSpecialization
       FROM dental_patient_appointments a
       LEFT JOIN dental_users u ON a.patient_id = u.user_id
       LEFT JOIN dental_doctors d ON a.doctor_id = d.doctor_id
       WHERE (? IS NULL OR a.patient_id = ?)
         AND (? IS NULL OR a.doctor_id = ?)
         AND (? IS NULL OR a.status = ?)
       ORDER BY a.appointment_start ASC`,
      [patientId, patientId, doctorId, doctorId, status, status]
    );

    // Format image URLs for all appointments
    const formattedRows = rows.map(row => ({
      ...row,
      patientImage: row.patientImage ? row.patientImage.replace(/^public/, '') : null
    }));

    return NextResponse.json({ appointments: formattedRows }, { status: 200 });
  } catch (error) {
    console.error("GET /api/appointments error:", error);
    return NextResponse.json(
      { message: "Failed to load appointments" },
      { status: 500 }
    );
  }
}

function addMinutes(dateString, minutes) {
  // dateString expected 'YYYY-MM-DD HH:mm[:ss]'
  if (!dateString) return null;
  const normalized = normalizeDateTime(dateString);
  if (!normalized) return null;
  const m = normalized.match(/^(\d{4}-\d{2}-\d{2})\s(\d{2}):(\d{2}):(\d{2})$/);
  if (!m) return null;
  const [, datePart, hh, mm, ss] = m;
  const d = new Date(`${datePart}T${hh}:${mm}:${ss}`); // local time
  if (Number.isNaN(d.getTime())) return null;
  d.setMinutes(d.getMinutes() + minutes);
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  const h = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const s = String(d.getSeconds()).padStart(2, "0");
  return `${y}-${mo}-${da} ${h}:${mi}:${s}`;
}

async function doctorHasConflict({ doctorId, start, end }) {
  if (!doctorId) {
    return false;
  }

  const [rows] = await query(
    `SELECT appointment_id
       FROM dental_patient_appointments
       WHERE doctor_id = ?
         AND status NOT IN ('cancelled')
         AND (
           appointment_start < ?
           AND COALESCE(appointment_end, DATE_ADD(appointment_start, INTERVAL 15 MINUTE)) > ?
         )
       LIMIT 1`,
    [doctorId, end, start]
  );

  return rows.length > 0;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      patientId,
      doctorId,
      appointmentStart,
      appointmentType = "consultation",
      status = "scheduled",
      notes = null,
    } = body ?? {};

    if (!patientId || !appointmentStart) {
      return NextResponse.json(
        { message: "patientId and appointmentStart are required." },
        { status: 400 }
      );
    }

    const normalizedStart = normalizeDateTime(appointmentStart);

    if (!normalizedStart) {
      return NextResponse.json(
        { message: "appointmentStart must be a valid datetime." },
        { status: 400 }
      );
    }

    const normalizedEnd = addMinutes(normalizedStart, 15);

    if (!normalizedEnd) {
      return NextResponse.json(
        { message: "Unable to create default appointment duration." },
        { status: 400 }
      );
    }

    const doctorIdValue = doctorId ?? null;

    if (doctorIdValue) {
      const hasConflict = await doctorHasConflict({
        doctorId: doctorIdValue,
        start: normalizedStart,
        end: normalizedEnd,
      });

      if (hasConflict) {
        return NextResponse.json(
          { message: "Selected doctor is not available for this time slot." },
          { status: 409 }
        );
      }
    }

    const [result] = await query(
      `INSERT INTO dental_patient_appointments
         (patient_id, doctor_id, appointment_start, appointment_end, appointment_type, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        patientId,
        doctorIdValue,
        normalizedStart,
        normalizedEnd,
        appointmentType,
        status,
        notes,
      ]
    );

    return NextResponse.json(
      {
        message: "Appointment scheduled successfully",
        appointmentId: result.insertId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/appointments error:", error);
    return NextResponse.json(
      { message: "Failed to create appointment" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const {
      appointmentId,
      status,
      appointmentStart,
      appointmentEnd,
      notes,
      doctorId,
    } = body ?? {};

    if (!appointmentId) {
      return NextResponse.json(
        { message: "appointmentId is required." },
        { status: 400 }
      );
    }

    const updates = [];
    const params = [];

    let normalizedStartForConflict = null;
    let normalizedEndForConflict = null;
    let doctorIdForConflict = null;

if (status !== undefined && status !== null) {
  updates.push("status = ?");
  params.push(status);
}


    if (appointmentStart) {
      const normalizedStart = normalizeDateTime(appointmentStart);
      if (!normalizedStart) {
        return NextResponse.json(
          { message: "appointmentStart must be a valid datetime." },
          { status: 400 }
        );
      }
      updates.push("appointment_start = ?");
      params.push(normalizedStart);
      normalizedStartForConflict = normalizedStart;
    }

    if (appointmentEnd) {
      const normalizedEnd = normalizeDateTime(appointmentEnd);
      if (!normalizedEnd) {
        return NextResponse.json(
          { message: "appointmentEnd must be a valid datetime." },
          { status: 400 }
        );
      }
      updates.push("appointment_end = ?");
      params.push(normalizedEnd);
      normalizedEndForConflict = normalizedEnd;
    }

    if (doctorId) {
      updates.push("doctor_id = ?");
      params.push(doctorId);
      doctorIdForConflict = doctorId;
    }

    if (typeof notes === "string") {
      updates.push("notes = ?");
      params.push(notes);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { message: "No valid fields provided to update." },
        { status: 400 }
      );
    }

    if (normalizedStartForConflict && !normalizedEndForConflict) {
      normalizedEndForConflict = addMinutes(normalizedStartForConflict, 15);
    }

    if (!normalizedStartForConflict && normalizedEndForConflict) {
      const fallbackStart = addMinutes(normalizedEndForConflict, -15);
      normalizedStartForConflict = fallbackStart;
    }

    if (!doctorIdForConflict && doctorId) {
      doctorIdForConflict = doctorId;
    }

    if (
      doctorIdForConflict &&
      normalizedStartForConflict &&
      normalizedEndForConflict
    ) {
      const hasConflict = await doctorHasConflict({
        doctorId: doctorIdForConflict,
        start: normalizedStartForConflict,
        end: normalizedEndForConflict,
      });

      if (hasConflict) {
        return NextResponse.json(
          { message: "Selected doctor is not available for this time slot." },
          { status: 409 }
        );
      }
    }

    params.push(appointmentId);

    await query(
      `UPDATE dental_patient_appointments
         SET ${updates.join(", ")}, updated_at = CURRENT_TIMESTAMP
       WHERE appointment_id = ?`,
      params
    );

    return NextResponse.json(
      { message: "Appointment updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/appointments error:", error);
    return NextResponse.json(
      { message: "Failed to update appointment" },
      { status: 500 }
    );
  }
}