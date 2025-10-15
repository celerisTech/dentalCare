import { NextResponse } from "next/server";
import { query } from "../../config/db";

const otpStore = global.__otpStore || (global.__otpStore = new Map());

// Fetch user by mobile (login only)
async function getUserByMobile(mobile) {
  const [rows] = await query(
    `SELECT
      user_id AS userId,
      full_name AS fullName,
      email,
      phone,
      role,
      created_at AS createdAt,
      updated_at AS updatedAt
    FROM dental_users
    WHERE phone = ?
    LIMIT 1`,
    [mobile]
  );
  return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
}

export async function POST(request) {
  try {
    const { mobile, otp } = await request.json();

    if (!mobile || !otp) {
      return NextResponse.json({ success: false, error: "Mobile and OTP required" }, { status: 400 });
    }

    if (!/^\d{10}$/.test(String(mobile))) {
      return NextResponse.json({ success: false, error: "Invalid mobile number" }, { status: 400 });
    }

    const authKey = process.env.MSG91_AUTH_KEY;

    // ===========================
    // 1️⃣ Local/mock OTP verification (development)
    // ===========================
    if (!authKey) {
      const record = otpStore.get(String(mobile));
      if (!record) {
        return NextResponse.json({ success: false, otpVerified: false, error: "OTP not found" }, { status: 400 });
      }
      if (Date.now() > record.expiresAt) {
        otpStore.delete(String(mobile));
        return NextResponse.json({ success: false, otpVerified: false, error: "OTP expired" }, { status: 400 });
      }
      if (String(record.otp) !== String(otp)) {
        return NextResponse.json({ success: false, otpVerified: false, error: "Invalid OTP" }, { status: 400 });
      }

      // OTP valid → delete record
      otpStore.delete(String(mobile));

      // Check if user exists (login)
      const user = await getUserByMobile(mobile);
      if (user) {
        return NextResponse.json({ success: true, otpVerified: true, user, mock: true });
      }

      // Signup case (user not exist)
      return NextResponse.json({ success: true, otpVerified: true, mock: true });
    }

    // ===========================
    // 2️⃣ MSG91 OTP verification
    // ===========================
    const resp = await fetch("https://control.msg91.com/api/v5/otp/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authkey: authKey,
      },
      body: JSON.stringify({ mobile: `91${mobile}`, otp }),
    });

    const text = await resp.text();
    let data;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = { raw: text }; }

    const normalizedMessage = String(data?.message || text || "").toLowerCase();
    const isSuccess = data?.type === "success" || normalizedMessage.includes("already verified") || resp.ok;

    if (!isSuccess) {
      return NextResponse.json({
        success: false,
        otpVerified: false,
        error: data?.message || text || "Invalid OTP",
        providerStatus: resp.status,
      }, { status: resp.status || 400 });
    }

    // OTP valid → check user
    const user = await getUserByMobile(mobile);
    if (user) {
      return NextResponse.json({
        success: true,
        otpVerified: true,
        alreadyVerified: normalizedMessage.includes("already verified"),
        user,
      });
    }

    // Signup case (user not exist)
    return NextResponse.json({
      success: true,
      otpVerified: true,
      alreadyVerified: normalizedMessage.includes("already verified"),
    });

  } catch (err) {
    console.error("verify-otp error:", err);
    return NextResponse.json({ success: false, otpVerified: false, error: "Server error verifying OTP" }, { status: 500 });
  }
}
