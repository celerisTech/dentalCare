import { NextResponse } from "next/server";
import { query } from "../../config/db";
import path from "path";
import fs from "fs/promises";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".pdf"]);

function sanitizeBaseName(name) {
  return String(name || "file")
    .replace(/[^a-z0-9-_\.]/gi, "_")
    .replace(/_+/g, "_")
    .slice(0, 80);
}

export async function POST(request) {
  try {
    const form = await request.formData();
    const prescriptionIdRaw = form.get("prescriptionId");
    const prescriptionId = prescriptionIdRaw ? Number.parseInt(prescriptionIdRaw, 10) : null;

    // Collect files from 'files' (multiple) and 'file' (single)
    const files = [];
    const many = form.getAll("files");
    if (many && many.length) files.push(...many);
    const single = form.get("file");
    if (single) files.push(single);

    const uploadables = files.filter((f) => f && typeof f.arrayBuffer === "function");
    if (uploadables.length === 0) {
      return NextResponse.json({ message: "No files uploaded" }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", "prescriptions");
    await fs.mkdir(uploadDir, { recursive: true });

    const saved = [];
    for (const file of uploadables) {
      const originalName = sanitizeBaseName(file.name || "file");
      const ext = path.extname(originalName).toLowerCase() || ".bin";
      if (!ALLOWED_EXTS.has(ext)) {
        return NextResponse.json({ message: `Unsupported file type: ${ext}` }, { status: 415 });
      }

      const base = originalName.slice(0, originalName.length - ext.length) || "file";
      const unique = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const filename = `${unique}_${base}${ext}`;
      const filepath = path.join(uploadDir, filename);

      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(filepath, buffer);

      const url = `/uploads/prescriptions/${filename}`;
      let fileId = null;
      if (prescriptionId && Number.isInteger(prescriptionId)) {
        const [result] = await query(
          `INSERT INTO dental_prescription_files (prescription_id, file_url, mime_type, size_bytes)
           VALUES (?, ?, ?, ?)`,
          [prescriptionId, url, file.type || null, buffer.length]
        );
        fileId = result.insertId;
      }

      saved.push({ url, fileId, name: originalName, size: buffer.length, mime: file.type || null });
    }

    return NextResponse.json({ files: saved }, { status: 201 });
  } catch (error) {
    console.error("POST /api/uploads/prescriptions error:", error);
    return NextResponse.json({ message: "Upload failed" }, { status: 500 });
  }
}
