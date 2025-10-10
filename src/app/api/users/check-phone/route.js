import { NextResponse } from "next/server";
import mysql from "mysql2/promise";

export async function POST(request) {
  const { mobile } = await request.json();

  if (!mobile) {
    return NextResponse.json({ error: "Mobile is required" }, { status: 400 });
  }

  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
    });

    const [rows] = await connection.execute(
      "SELECT * FROM dental_users WHERE phone = ?",
      [mobile]
    );

    await connection.end();

    if (rows.length > 0) {
      return NextResponse.json({ exists: true });
    } else {
      return NextResponse.json({ exists: false });
    }
  } catch (err) {
    console.error("Check phone error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
