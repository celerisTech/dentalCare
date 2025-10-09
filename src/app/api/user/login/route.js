import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "../../config/db";

function isValidEmail(candidate) {
  return /.+@.+\..+/.test(candidate);
}

function normalizePhone(candidate) {
  return candidate.replace(/[^0-9]/g, "");
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { identifier, password } = body ?? {};

    if (!identifier || !password) {
      return NextResponse.json(
        { message: "Identifier and password are required." },
        { status: 400 }
      );
    }

    const trimmedIdentifier = String(identifier).trim();
    const isEmail = isValidEmail(trimmedIdentifier.toLowerCase());

    let rows;

    if (isEmail) {
      const normalizedEmail = trimmedIdentifier.toLowerCase();
      const [result] = await query(
        `SELECT user_id, password_hash, role, is_active, full_name, phone
           FROM dental_users
           WHERE LOWER(email) = ?
           LIMIT 1`,
        [normalizedEmail]
      );
      rows = result;
    } else {
      const normalizedPhone = normalizePhone(trimmedIdentifier);

      if (!normalizedPhone) {
        return NextResponse.json(
          { message: "Please provide a valid email or phone number." },
          { status: 400 }
        );
      }

      const [result] = await query(
        `SELECT user_id, password_hash, role, is_active, full_name, phone
           FROM dental_users
           WHERE REGEXP_REPLACE(phone, '[^0-9]', '') = ?
           LIMIT 1`,
        [normalizedPhone]
      );
      rows = result;
    }

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { message: "Invalid credentials." },
        { status: 401 }
      );
    }

    const user = rows[0];

    if (!user.is_active) {
      return NextResponse.json(
        { message: "This account is currently inactive." },
        { status: 403 }
      );
    }

    const passwordMatches = await bcrypt.compare(
      String(password),
      user.password_hash
    );

    if (!passwordMatches) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    await query(
      `UPDATE dental_users SET last_login_at = NOW() WHERE user_id = ?`,
      [user.user_id]
    );

    return NextResponse.json(
      {
        message: "Login successful",
        user: {
          userId: user.user_id,
          role: user.role,
          fullName: user.full_name ?? null,
          phone: user.phone ?? null,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
