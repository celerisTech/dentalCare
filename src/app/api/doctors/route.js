import { NextResponse } from "next/server";
import { query } from "../config/db";

export async function GET() {
  try {
    const [rows] = await query(
      `SELECT
         doctor_id AS doctorId,
         CONCAT(first_name, ' ', last_name) AS fullName,
         first_name AS firstName,
         last_name AS lastName,
         specialization,
         email,
         phone
       FROM dental_doctors
       ORDER BY first_name, last_name`
    );

    return NextResponse.json({ doctors: rows }, { status: 200 });
  } catch (error) {
    console.error("GET /api/doctors error:", error);
    return NextResponse.json(
      { message: "Failed to load doctors" },
      { status: 500 }
    );
  }
}
