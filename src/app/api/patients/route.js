
import { NextResponse } from "next/server";
import { query } from "../config/db";

export async function POST(request) {
  try {
    const body = await request.json();
    const { full_name, email, phone, role, is_active = 1 } = body;

    // ✅ Validate required fields
    if (!full_name || !email || !phone || !role) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // ✅ Check if email or phone already exists
    const rows = await query(
      "SELECT * FROM dental_users WHERE email = ? OR phone = ?",
      [email, phone]
    );

    // ⚙️ Handle result correctly based on query return type
    const existingUser = Array.isArray(rows) ? rows[0] : rows;

    if (existingUser) {
      let conflictField = "";
      if (existingUser.email === email) conflictField = "Email";
      else if (existingUser.phone === phone) conflictField = "Phone number";

      if (conflictField) {
        return NextResponse.json(
          { error: `${conflictField} already exists.` },
          { status: 409 }
        );
      }
    }

    // ✅ Insert new user
    const result = await query(
      `INSERT INTO dental_users 
       (full_name, email, phone, role, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
      [full_name, email, phone, role, is_active]
    );

    return NextResponse.json({
      message: "User added successfully",
      userId: result.insertId,
    });
  } catch (error) {
    console.error("API Error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return NextResponse.json(
        { error: "Email or phone number already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";

  const sql = `
    SELECT user_id, full_name, phone 
    FROM dental_users 
    WHERE role = 'patient' AND phone LIKE ? 
    LIMIT 10
  `;
  const params = [`%${search}%`];
  const [rows] = await query(sql, params); // destructure to get rows only
  return new Response(JSON.stringify(rows), { status: 200 });
}
