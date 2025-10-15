// import { NextResponse } from "next/server";
// import mysql from "mysql2/promise";
// import fs from "fs";
// import path from "path";

// // Database connection pool
// const pool = mysql.createPool({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASS,
//   database: process.env.DB_NAME,
//   connectionLimit: 10,
// });

// // GET - Fetch all users or single user
// export async function GET(request) {
//   try {
//     const { searchParams } = new URL(request.url);
//     const id = searchParams.get("id");
//     const role = searchParams.get("role");
//     const is_active = searchParams.get("is_active");

//     if (id) {
//       // Get single user
//       const [rows] = await pool.query(
//         `SELECT 
//           user_id,
//           full_name,
//           email,
//           phone,
//           role,
//           image_url,
//           location,
//           doctor_id,
//           is_active,
//           last_login_at,
//           created_at,
//           updated_at
//          FROM dental_users 
//          WHERE user_id = ?`,
//         [id]
//       );

//       if (!rows || rows.length === 0) {
//         return NextResponse.json({ message: "User not found" }, { status: 404 });
//       }

//       const user = rows[0];
      
//       // Format image URL
//       if (user.image_url) {
//         user.image_url = user.image_url.replace(/^public/, '');
//       }

//       return NextResponse.json({ user }, { status: 200 });
//     }

//     // Get all users with filters
//     let whereClause = "";
//     const queryParams = [];

//     if (role) {
//       whereClause += " WHERE role = ?";
//       queryParams.push(role);
//     }

//     if (is_active !== null) {
//       whereClause += whereClause ? " AND is_active = ?" : " WHERE is_active = ?";
//       queryParams.push(is_active === "true" ? 1 : 0);
//     }

//     const [rows] = await pool.query(
//       `SELECT 
//         user_id,
//         full_name,
//         email,
//         phone,
//         role,
//         image_url,
//         location,
//         doctor_id,
//         is_active,
//         last_login_at,
//         created_at,
//         updated_at
//        FROM dental_users 
//        ${whereClause}
//        ORDER BY created_at DESC`,
//       queryParams
//     );

//     // Format image URLs
//     const users = rows.map(user => ({
//       ...user,
//       image_url: user.image_url ? user.image_url.replace(/^public/, '') : null
//     }));

//     return NextResponse.json({ users }, { status: 200 });

//   } catch (error) {
//     console.error("GET /api/users error:", error);
//     return NextResponse.json({ message: "Failed to load users" }, { status: 500 });
//   }
// }

// // POST - Create new user
// export async function POST(request) {
//   try {
//     const formData = await request.formData();
    
//     const full_name = formData.get("full_name");
//     const email = formData.get("email");
//     const phone = formData.get("phone");
//     const role = formData.get("role");
//     const location = formData.get("location");
//     const doctor_id = formData.get("doctor_id");
//     const is_active = formData.get("is_active");
//     const imageFile = formData.get("image");

//     // Validate required fields
//     if (!full_name || !email || !phone || !role) {
//       return NextResponse.json(
//         { message: "Full name, email, phone, and role are required" },
//         { status: 400 }
//       );
//     }

//     let image_url = null;

//     // Handle image upload
//     if (imageFile && imageFile.size > 0) {
//       // Validate file type
//       if (!imageFile.type.startsWith('image/')) {
//         return NextResponse.json(
//           { message: "Only image files are allowed" },
//           { status: 400 }
//         );
//       }

//       // Validate file size (max 5MB)
//       if (imageFile.size > 5 * 1024 * 1024) {
//         return NextResponse.json(
//           { message: "Image size should be less than 5MB" },
//           { status: 400 }
//         );
//       }

//       const uploadsDir = path.join(process.cwd(), "public", "uploads", "user_profile");
      
//       // Create directory if it doesn't exist
//       if (!fs.existsSync(uploadsDir)) {
//         fs.mkdirSync(uploadsDir, { recursive: true });
//       }

//       // Generate unique filename
//       const fileExtension = path.extname(imageFile.name);
//       const fileName = `user_${Date.now()}${fileExtension}`;
//       const filePath = path.join(uploadsDir, fileName);

//       // Convert file to buffer and save
//       const bytes = await imageFile.arrayBuffer();
//       const buffer = Buffer.from(bytes);
//       fs.writeFileSync(filePath, buffer);

//       // Save relative path without 'public'
//       image_url = `/uploads/user_profile/${fileName}`;
//     }

//     // Check if email or phone already exists
//     const [existing] = await pool.query(
//       "SELECT user_id FROM dental_users WHERE email = ? OR phone = ?",
//       [email, phone]
//     );

//     if (existing.length > 0) {
//       return NextResponse.json(
//         { message: "User with this email or phone already exists" },
//         { status: 409 }
//       );
//     }

//     // Insert new user
//     const [result] = await pool.query(
//       `INSERT INTO dental_users 
//         (full_name, email, phone, role, image_url, location, doctor_id, is_active, created_at, updated_at)
//        VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
//       [
//         full_name,
//         email,
//         phone,
//         role,
//         image_url,
//         location || null,
//         doctor_id ? parseInt(doctor_id) : null,
//         is_active ? 1 : 0
//       ]
//     );

//     return NextResponse.json(
//       { 
//         message: "User created successfully",
//         user_id: result.insertId 
//       },
//       { status: 201 }
//     );

//   } catch (error) {
//     console.error("POST /api/users error:", error);
//     return NextResponse.json({ message: "Failed to create user" }, { status: 500 });
//   }
// }

// // PUT - Update user
// export async function PUT(request) {
//   try {
//     const { searchParams } = new URL(request.url);
//     const id = searchParams.get("id");

//     if (!id) {
//       return NextResponse.json({ message: "User ID is required" }, { status: 400 });
//     }

//     const formData = await request.formData();
    
//     const full_name = formData.get("full_name");
//     const email = formData.get("email");
//     const phone = formData.get("phone");
//     const role = formData.get("role");
//     const location = formData.get("location");
//     const doctor_id = formData.get("doctor_id");
//     const is_active = formData.get("is_active");
//     const imageFile = formData.get("image");

//     // Validate required fields
//     if (!full_name || !email || !phone || !role) {
//       return NextResponse.json(
//         { message: "Full name, email, phone, and role are required" },
//         { status: 400 }
//       );
//     }

//     let image_url = null;

//     // Handle image upload
//     if (imageFile && imageFile.size > 0) {
//       // Validate file type
//       if (!imageFile.type.startsWith('image/')) {
//         return NextResponse.json(
//           { message: "Only image files are allowed" },
//           { status: 400 }
//         );
//       }

//       // Validate file size (max 5MB)
//       if (imageFile.size > 5 * 1024 * 1024) {
//         return NextResponse.json(
//           { message: "Image size should be less than 5MB" },
//           { status: 400 }
//         );
//       }

//       const uploadsDir = path.join(process.cwd(), "public", "uploads", "user_profile");
      
//       // Create directory if it doesn't exist
//       if (!fs.existsSync(uploadsDir)) {
//         fs.mkdirSync(uploadsDir, { recursive: true });
//       }

//       // Generate unique filename
//       const fileExtension = path.extname(imageFile.name);
//       const fileName = `user_${id}_${Date.now()}${fileExtension}`;
//       const filePath = path.join(uploadsDir, fileName);

//       // Convert file to buffer and save
//       const bytes = await imageFile.arrayBuffer();
//       const buffer = Buffer.from(bytes);
//       fs.writeFileSync(filePath, buffer);

//       // Save relative path without 'public'
//       image_url = `/uploads/user_profile/${fileName}`;
//     }

//     // Build update query
//     const updates = [];
//     const params = [];

//     updates.push("full_name = ?"); params.push(full_name);
//     updates.push("email = ?"); params.push(email);
//     updates.push("phone = ?"); params.push(phone);
//     updates.push("role = ?"); params.push(role);
//     updates.push("location = ?"); params.push(location || null);
//     updates.push("doctor_id = ?"); params.push(doctor_id ? parseInt(doctor_id) : null);
//     updates.push("is_active = ?"); params.push(is_active ? 1 : 0);
    
//     if (image_url) {
//       updates.push("image_url = ?"); 
//       params.push(image_url);
//     }

//     updates.push("updated_at = NOW()");

//     params.push(id);

//     const [result] = await pool.query(
//       `UPDATE dental_users 
//        SET ${updates.join(", ")} 
//        WHERE user_id = ?`,
//       params
//     );

//     if (result.affectedRows === 0) {
//       return NextResponse.json({ message: "User not found" }, { status: 404 });
//     }

//     return NextResponse.json(
//       { 
//         message: "User updated successfully",
//         image_url: image_url 
//       },
//       { status: 200 }
//     );

//   } catch (error) {
//     console.error("PUT /api/users error:", error);
//     return NextResponse.json({ message: "Failed to update user" }, { status: 500 });
//   }
// }

// // DELETE - Delete user
// export async function DELETE(request) {
//   try {
//     const { searchParams } = new URL(request.url);
//     const id = searchParams.get("id");

//     if (!id) {
//       return NextResponse.json({ message: "User ID is required" }, { status: 400 });
//     }

//     const [result] = await pool.query(
//       "DELETE FROM dental_users WHERE user_id = ?",
//       [id]
//     );

//     if (result.affectedRows === 0) {
//       return NextResponse.json({ message: "User not found" }, { status: 404 });
//     }

//     return NextResponse.json(
//       { message: "User deleted successfully" },
//       { status: 200 }
//     );

//   } catch (error) {
//     console.error("DELETE /api/users error:", error);
//     return NextResponse.json({ message: "Failed to delete user" }, { status: 500 });
//   }
// }


import { NextResponse } from "next/server";
import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";

// Database connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  connectionLimit: 10,
});

// GET - Fetch all users or single user
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const role = searchParams.get("role");
    const is_active = searchParams.get("is_active");

    if (id) {
      // Get single user
      const [rows] = await pool.query(
        `SELECT 
          user_id,
          full_name,
          email,
          phone,
          role,
          image_url,
          location,
          doctor_id,
          is_active,
          last_login_at,
          created_at,
          updated_at
         FROM dental_users 
         WHERE user_id = ?`,
        [id]
      );

      if (!rows || rows.length === 0) {
        return NextResponse.json({ message: "User not found" }, { status: 404 });
      }

      const user = rows[0];
      
      // Format image URL
      if (user.image_url) {
        user.image_url = user.image_url.replace(/^public/, '');
      }

      return NextResponse.json({ user }, { status: 200 });
    }

    // Get all users with filters
    let whereClause = "";
    const queryParams = [];

    if (role) {
      whereClause += " WHERE role = ?";
      queryParams.push(role);
    }

    if (is_active !== null) {
      whereClause += whereClause ? " AND is_active = ?" : " WHERE is_active = ?";
      queryParams.push(is_active === "true" ? 1 : 0);
    }

    const [rows] = await pool.query(
      `SELECT 
        user_id,
        full_name,
        email,
        phone,
        role,
        image_url,
        location,
        doctor_id,
        is_active,
        last_login_at,
        created_at,
        updated_at
       FROM dental_users 
       ${whereClause}
       ORDER BY created_at DESC`,
      queryParams
    );

    // Format image URLs
    const users = rows.map(user => ({
      ...user,
      image_url: user.image_url ? user.image_url.replace(/^public/, '') : null
    }));

    return NextResponse.json({ users }, { status: 200 });

  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json({ message: "Failed to load users" }, { status: 500 });
  }
}

// POST - Create new user
export async function POST(request) {
  try {
    const formData = await request.formData();
    
    const full_name = formData.get("full_name");
    const email = formData.get("email");
    const phone = formData.get("phone");
    const role = formData.get("role");
    const location = formData.get("location");
    const doctor_id = formData.get("doctor_id");
    const is_active = formData.get("is_active");
    const imageFile = formData.get("image");

    // Validate required fields - only name and phone are mandatory
    if (!full_name || !phone) {
      return NextResponse.json(
        { message: "Full name and phone are required" },
        { status: 400 }
      );
    }

    let image_url = null;

    // Handle image upload
    if (imageFile && imageFile.size > 0) {
      // Validate file type
      if (!imageFile.type.startsWith('image/')) {
        return NextResponse.json(
          { message: "Only image files are allowed" },
          { status: 400 }
        );
      }

      // Validate file size (max 5MB)
      if (imageFile.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { message: "Image size should be less than 5MB" },
          { status: 400 }
        );
      }

      const uploadsDir = path.join(process.cwd(), "public", "uploads", "user_profile");
      
      // Create directory if it doesn't exist
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      // Generate unique filename
      const fileExtension = path.extname(imageFile.name);
      const fileName = `user_${Date.now()}${fileExtension}`;
      const filePath = path.join(uploadsDir, fileName);

      // Convert file to buffer and save
      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      fs.writeFileSync(filePath, buffer);

      // Save relative path without 'public'
      image_url = `/uploads/user_profile/${fileName}`;
    }

    // Check if phone already exists
    const [existing] = await pool.query(
      "SELECT user_id FROM dental_users WHERE phone = ?",
      [phone]
    );

    if (existing.length > 0) {
      return NextResponse.json(
        { message: "User with this phone already exists" },
        { status: 409 }
      );
    }

    // Insert new user
    const [result] = await pool.query(
      `INSERT INTO dental_users 
        (full_name, email, phone, role, image_url, location, doctor_id, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        full_name,
        email || null,
        phone,
        role || "patient",
        image_url,
        location || null,
        doctor_id ? parseInt(doctor_id) : null,
        is_active ? 1 : 0
      ]
    );

    return NextResponse.json(
      { 
        message: "User created successfully",
        user_id: result.insertId 
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("POST /api/users error:", error);
    return NextResponse.json({ message: "Failed to create user" }, { status: 500 });
  }
}

// PUT - Update user
export async function PUT(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "User ID is required" }, { status: 400 });
    }

    const formData = await request.formData();
    
    const full_name = formData.get("full_name");
    const email = formData.get("email");
    const phone = formData.get("phone");
    const role = formData.get("role");
    const location = formData.get("location");
    const doctor_id = formData.get("doctor_id");
    const is_active = formData.get("is_active");
    const imageFile = formData.get("image");

    // Validate required fields - only name and phone are mandatory
    if (!full_name || !phone) {
      return NextResponse.json(
        { message: "Full name and phone are required" },
        { status: 400 }
      );
    }

    let image_url = null;

    // Handle image upload
    if (imageFile && imageFile.size > 0) {
      // Validate file type
      if (!imageFile.type.startsWith('image/')) {
        return NextResponse.json(
          { message: "Only image files are allowed" },
          { status: 400 }
        );
      }

      // Validate file size (max 5MB)
      if (imageFile.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { message: "Image size should be less than 5MB" },
          { status: 400 }
        );
      }

      const uploadsDir = path.join(process.cwd(), "public", "uploads", "user_profile");
      
      // Create directory if it doesn't exist
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      // Generate unique filename
      const fileExtension = path.extname(imageFile.name);
      const fileName = `user_${id}_${Date.now()}${fileExtension}`;
      const filePath = path.join(uploadsDir, fileName);

      // Convert file to buffer and save
      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      fs.writeFileSync(filePath, buffer);

      // Save relative path without 'public'
      image_url = `/uploads/user_profile/${fileName}`;
    }

    // Build update query
    const updates = [];
    const params = [];

    updates.push("full_name = ?"); params.push(full_name);
    updates.push("email = ?"); params.push(email || null);
    updates.push("phone = ?"); params.push(phone);
    updates.push("role = ?"); params.push(role || "patient");
    updates.push("location = ?"); params.push(location || null);
    updates.push("doctor_id = ?"); params.push(doctor_id ? parseInt(doctor_id) : null);
    updates.push("is_active = ?"); params.push(is_active ? 1 : 0);
    
    if (image_url) {
      updates.push("image_url = ?"); 
      params.push(image_url);
    }

    updates.push("updated_at = NOW()");

    params.push(id);

    const [result] = await pool.query(
      `UPDATE dental_users 
       SET ${updates.join(", ")} 
       WHERE user_id = ?`,
      params
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(
      { 
        message: "User updated successfully",
        image_url: image_url 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("PUT /api/users error:", error);
    return NextResponse.json({ message: "Failed to update user" }, { status: 500 });
  }
}

// DELETE - Delete user
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "User ID is required" }, { status: 400 });
    }

    const [result] = await pool.query(
      "DELETE FROM dental_users WHERE user_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(
      { message: "User deleted successfully" },
      { status: 200 }
    );

  } catch (error) {
    console.error("DELETE /api/users error:", error);
    return NextResponse.json({ message: "Failed to delete user" }, { status: 500 });
  }
}