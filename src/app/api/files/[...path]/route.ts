import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { getCurrentUser, hasPermission } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const user = await getCurrentUser();
  if (!user || (!hasPermission(user, "complaint:read_confidential") && !hasPermission(user, "complaint:manage"))) {
    return NextResponse.json({ error: "Akses ditolak. Dokumen dilindungi." }, { status: 403 });
  }

  const { path: segments } = await context.params;
  if (!segments || segments.length < 2 || segments[0] !== "private") {
    return NextResponse.json({ error: "File tidak ditemukan." }, { status: 404 });
  }

  const fileName = path.basename(segments[1]);
  const fullPath = path.join(process.cwd(), "storage", "private", fileName);

  try {
    const fileBuffer = await readFile(fullPath);
    const ext = path.extname(fileName).toLowerCase();
    const contentType =
      ext === ".pdf"
        ? "application/pdf"
        : ext === ".png"
        ? "image/png"
        : ext === ".webp"
        ? "image/webp"
        : "image/jpeg";

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "File tidak ditemukan." }, { status: 404 });
  }
}

