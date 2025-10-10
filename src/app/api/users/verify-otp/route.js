// app/api/users/verify-otp/route.js
import { NextResponse } from "next/server";
import { query } from "../../config/db";

const otpStore = global.__otpStore || (global.__otpStore = new Map());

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
      return NextResponse.json({ success: false, error: "Invalid mobile" }, { status: 400 });
    }

    const authKey = process.env.MSG91_AUTH_KEY;
    if (!authKey) {
      // Local/mock verification using in-memory store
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

      const user = await getUserByMobile(mobile);
      if (!user) return NextResponse.json({ success: false, otpVerified: false, error: "User not found" }, { status: 404 });

      // success
      otpStore.delete(String(mobile)); // one-time
      return NextResponse.json({ success: true, otpVerified: true, mock: true, user });
    }

    // If MSG91 authKey exists, verify via provider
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

    if (isSuccess) {
      const user = await getUserByMobile(mobile);
      if (!user) {
        return NextResponse.json({ success: false, otpVerified: false, error: "User not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, otpVerified: true, alreadyVerified: normalizedMessage.includes("already verified"), user });
    }

    // provider returned error
    console.warn("MSG91 verify returned error:", resp.status, text);
    return NextResponse.json({ success: false, otpVerified: false, error: data?.message || text || "Invalid OTP", providerStatus: resp.status }, { status: resp.status || 400 });
  } catch (err) {
    console.error("verify-otp error:", err);
    // Try fallback: if DB has user, let them proceed (optional) — here we return 500
    return NextResponse.json({ success: false, error: "Server error verifying OTP" }, { status: 500 });
  }
}
