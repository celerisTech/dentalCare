// import { NextResponse } from "next/server";
// import bcrypt from "bcryptjs";
// import { query } from "../../config/db";

// const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 10);

// function isValidEmail(email) {
//   return /.+@.+\..+/.test(email);
// }

// export async function POST(request) {
//   try {
//     const body = await request.json();
//     const { firstName, lastName, email, phone, password } = body ?? {};

//     if (!firstName || !email || !password) {
//       return NextResponse.json(
//         { message: "First name, email, and password are required." },
//         { status: 400 }
//       );
//     }

//     if (!isValidEmail(email)) {
//       return NextResponse.json(
//         { message: "Please provide a valid email address." },
//         { status: 400 }
//       );
//     }

//     const sanitizedEmail = String(email).trim().toLowerCase();
//     const sanitizedPhone = phone ? String(phone).trim() : null;
//     const hashedPassword = await bcrypt.hash(String(password), SALT_ROUNDS);
//     const fullName = `${firstName} ${lastName}`;

//     const [existing] = await query(
//       "SELECT user_id FROM dental_users WHERE email = ? OR phone = ? LIMIT 1",
//       [sanitizedEmail, sanitizedPhone]
//     );

//     if (existing && existing.length > 0) {
//       return NextResponse.json(
//         { message: "An account with this email or phone already exists." },
//         { status: 409 }
//       );
//     }

//     const [result] = await query(
//       `INSERT INTO dental_users (email, password_hash, role, is_active, full_name, phone)
//        VALUES (?, ?, 'patient', 1, ?, ?)`,
//       [sanitizedEmail, hashedPassword, fullName, sanitizedPhone]
//     );

//     const userId = result?.insertId;

//     if (!userId) {
//       throw new Error("Failed to create user");
//     }

//     return NextResponse.json(
//       { message: "Signup successful", userId },
//       { status: 201 }
//     );
//   } catch (error) {
//     console.error("Signup error:", error);
//     return NextResponse.json(
//       { message: "Internal server error" },
//       { status: 500 }
//     );
//   }
// }
// import { NextResponse } from "next/server";
// import mysql from "mysql2/promise";

// export async function POST(request) {
//   const { firstName, lastName, email, phone } = await request.json();

//   if (!firstName || !lastName || !email || !phone) {
//     return NextResponse.json(
//       { error: "All fields are required" },
//       { status: 400 }
//     );
//   }

//   try {
//     const connection = await mysql.createConnection({
//       host: process.env.DB_HOST,
//       user: process.env.DB_USER,
//       password: process.env.DB_PASS,
//       database: process.env.DB_NAME,
//     });

//     // Check if user already exists
//     const [existingUser] = await connection.execute(
//       "SELECT * FROM dental_users WHERE phone = ? OR email = ?",
//       [phone, email]
//     );

//     if (existingUser.length > 0) {
//       await connection.end();
//       return NextResponse.json(
//         { error: "User already exists, please login." },
//         { status: 409 }
//       );
//     }

//     // Insert new user
//     await connection.execute(
//       `INSERT INTO dental_users 
//         (full_name, email, phone, role, is_active, created_at, updated_at) 
//        VALUES (?, ?, ?, 'patient', 1, NOW(), NOW())`,
//       [`${firstName} ${lastName}`, email, phone]
//     );

//     await connection.end();

//     return NextResponse.json({
//       success: true,
//       message: "User registered successfully!",
//     });
//   } catch (error) {
//     console.error("Signup error:", error);
//     return NextResponse.json({ error: "Failed to register user" }, { status: 500 });
//   }
// }
// import { NextResponse } from "next/server";
// import mysql from "mysql2/promise";

// export async function POST(request) {
//   const { firstName, lastName, email, phone } = await request.json();

//   if (!firstName || !lastName || !email || !phone) {
//     return NextResponse.json({ error: "All fields required" }, { status: 400 });
//   }

//   try {
//     const connection = await mysql.createConnection({
//       host: process.env.DB_HOST,
//       user: process.env.DB_USER,
//       password: process.env.DB_PASS,
//       database: process.env.DB_NAME,
//     });

//     const [existing] = await connection.execute(
//       "SELECT * FROM dental_users WHERE phone = ?",
//       [phone]
//     );

//     if (existing.length > 0) {
//       await connection.end();
//       return NextResponse.json({ error: "User already exists, login instead." }, { status: 409 });
//     }

//     await connection.execute(
//       `INSERT INTO dental_users (full_name, email, phone, role, is_active, created_at, updated_at)
//        VALUES (?, ?, ?, 'patient', 1, NOW(), NOW())`,
//       [`${firstName} ${lastName}`, email, phone]
//     );

//     await connection.end();

//     return NextResponse.json({ success: true });
//   } catch (err) {
//     console.error("Signup error:", err);
//     return NextResponse.json({ error: "Signup failed" }, { status: 500 });
//   }
// }
import { NextResponse } from "next/server";
import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";

export async function POST(request) {
  try {
    const formData = await request.formData();
    
    const firstName = formData.get("firstName");
    const lastName = formData.get("lastName");
    const email = formData.get("email");
    const phone = formData.get("phone");
    const location = formData.get("location");
    const imageFile = formData.get("image");

    if (!firstName || !phone) {
      return NextResponse.json({ error: "First name and phone are required" }, { status: 400 });
    }

    let imageUrl = null;

    // Handle image upload
    if (imageFile && imageFile.size > 0) {
      const uploadsDir = path.join(process.cwd(), "public", "uploads", "patient_profile");
      
      // Create directory if it doesn't exist
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      // Generate unique filename
      const fileExtension = path.extname(imageFile.name);
      const fileName = `patient_${phone}_${Date.now()}${fileExtension}`;
      const filePath = path.join(uploadsDir, fileName);

      // Convert file to buffer and save
      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      fs.writeFileSync(filePath, buffer);

      imageUrl = `/uploads/patient_profile/${fileName}`;
    }

    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
    });

    // Check if user already exists
    const [existing] = await connection.execute(
      "SELECT * FROM dental_users WHERE phone = ?",
      [phone]
    );

    if (existing.length > 0) {
      await connection.end();
      return NextResponse.json({ error: "User already exists, login instead." }, { status: 409 });
    }

    // Insert new user
    await connection.execute(
      `INSERT INTO dental_users (full_name, email, phone, role, image_url, location, is_active, created_at, updated_at)
       VALUES (?, ?, ?, 'patient', ?, ?, 1, NOW(), NOW())`,
      [`${firstName} ${lastName}`, email || null, phone, imageUrl, location || null]
    );

    await connection.end();

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json({ error: "Signup failed" }, { status: 500 });
  }
}