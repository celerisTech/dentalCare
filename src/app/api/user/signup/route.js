import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "../../config/db";

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 10);

function isValidEmail(email) {
  return /.+@.+\..+/.test(email);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, phone, password } = body ?? {};

    if (!firstName || !email || !password) {
      return NextResponse.json(
        { message: "First name, email, and password are required." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const sanitizedEmail = String(email).trim().toLowerCase();
    const sanitizedPhone = phone ? String(phone).trim() : null;
    const hashedPassword = await bcrypt.hash(String(password), SALT_ROUNDS);
    const fullName = `${firstName} ${lastName}`;

    const [existing] = await query(
      "SELECT user_id FROM dental_users WHERE email = ? OR phone = ? LIMIT 1",
      [sanitizedEmail, sanitizedPhone]
    );

    if (existing && existing.length > 0) {
      return NextResponse.json(
        { message: "An account with this email or phone already exists." },
        { status: 409 }
      );
    }

    const [result] = await query(
      `INSERT INTO dental_users (email, password_hash, role, is_active, full_name, phone)
       VALUES (?, ?, 'patient', 1, ?, ?)`,
      [sanitizedEmail, hashedPassword, fullName, sanitizedPhone]
    );

    const userId = result?.insertId;

    if (!userId) {
      throw new Error("Failed to create user");
    }

    return NextResponse.json(
      { message: "Signup successful", userId },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
