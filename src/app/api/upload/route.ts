import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/security";

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const ALLOWED_DOC_TYPES: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const ALLOWED_VIDEO_TYPES: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`upload:${ip}`, 30, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Terlalu banyak unggahan. Coba lagi sebentar." }, { status: 429 });
  }

  try {
    const user = await getCurrentUser();
    const formData = await req.formData();
    const file = formData.get("file");
    const scope = String(formData.get("scope") || "public"); // "public" | "public-doc" | "private-complaint" | "video"

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 });
    }

    // Require authentication for non-complaint uploads
    if (scope !== "private-complaint" && !user) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu untuk mengunggah file." }, { status: 401 });
    }

    const mime = file.type;
    let ext: string | undefined;
    let maxBytes = 5 * 1024 * 1024; // 5 MB default

    if (scope === "video") {
      ext = ALLOWED_VIDEO_TYPES[mime];
      maxBytes = 20 * 1024 * 1024; // 20 MB for video
      if (!ext) {
        return NextResponse.json({ error: "Format video harus MP4 atau WebM." }, { status: 400 });
      }
    } else if (scope === "public-doc") {
      ext = mime === "application/pdf" ? ".pdf" : undefined;
      maxBytes = 15 * 1024 * 1024; // 15 MB for official SK PDF
      if (!ext) {
        return NextResponse.json({ error: "Dokumen SK harus berformat PDF." }, { status: 400 });
      }
    } else if (scope === "private-complaint") {
      ext = ALLOWED_DOC_TYPES[mime];
      maxBytes = 5 * 1024 * 1024;
      if (!ext) {
        return NextResponse.json(
          { error: "Format lampiran pengaduan hanya mendukung JPG, PNG, WebP, atau PDF." },
          { status: 400 }
        );
      }
    } else {
      ext = ALLOWED_IMAGE_TYPES[mime];
      maxBytes = 5 * 1024 * 1024;
      if (!ext) {
        return NextResponse.json(
          { error: "Format foto hanya mendukung JPG, PNG, WebP, atau GIF." },
          { status: 400 }
        );
      }
    }

    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: `Ukuran file melebihi batas maksimal (${Math.round(maxBytes / (1024 * 1024))} MB).` },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const randomName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;

    const isPrivate = scope === "private-complaint";
    const dirPath = isPrivate
      ? path.join(process.cwd(), "storage", "private")
      : path.join(process.cwd(), "public", "uploads");

    await mkdir(dirPath, { recursive: true });
    await writeFile(path.join(dirPath, randomName), buffer);

    const url = isPrivate ? `/api/files/private/${randomName}` : `/uploads/${randomName}`;

    const media = await prisma.media.create({
      data: {
        fileName: randomName,
        originalName: file.name.slice(0, 120),
        mimeType: mime,
        sizeBytes: file.size,
        url,
        storageType: isPrivate ? "PRIVATE" : "PUBLIC",
        uploadedById: user?.id || null,
      },
    });

    return NextResponse.json({
      id: media.id,
      url: media.url,
      fileName: media.fileName,
      originalName: media.originalName,
      mimeType: media.mimeType,
      sizeBytes: media.sizeBytes,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Gagal mengunggah file." }, { status: 500 });
  }
}

