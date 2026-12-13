import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, recordAuditLog, sanitizeText } from "@/lib/security";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";

const registerSchema = z.object({
  fullName: z.string().min(3, "Nama lengkap minimal 3 karakter").max(100),
  username: z
    .string()
    .min(4, "Username minimal 4 karakter")
    .max(32)
    .regex(/^[a-zA-Z0-9_]+$/, "Username hanya boleh huruf, angka, dan underscore"),
  email: z.string().email("Format email tidak valid"),
  phone: z.string().min(9, "Nomor WhatsApp tidak valid").max(20).optional(),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(100),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`register:${ip}`, 10, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Terlalu banyak pendaftaran. Coba lagi nanti." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Input tidak valid" }, { status: 400 });
    }

    const username = parsed.data.username.toLowerCase();
    const email = parsed.data.email.toLowerCase();

    const exists = await prisma.user.findFirst({
      where: { OR: [{ username }, { email }] },
    });
    if (exists) {
      return NextResponse.json({ error: "Username atau email sudah terdaftar." }, { status: 409 });
    }

    const visitorRole = await prisma.role.findUnique({ where: { code: "PENGUNJUNG" } });
    if (!visitorRole) {
      return NextResponse.json({ error: "Role pengunjung belum tersedia." }, { status: 500 });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = await prisma.user.create({
      data: {
        username,
        email,
        fullName: sanitizeText(parsed.data.fullName),
        phone: parsed.data.phone ? sanitizeText(parsed.data.phone) : null,
        passwordHash,
        roleId: visitorRole.id,
      },
      include: { role: true },
    });

    await recordAuditLog({
      userId: user.id,
      action: "REGISTER",
      entity: "User",
      entityId: user.id,
      details: "Pendaftaran akun pengunjung",
      ipAddress: ip,
    });

    const token = await signSessionToken({
      userId: user.id,
      username: user.username,
      roleCode: user.role.code,
      villageUnitId: null,
    });

    const res = NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: { code: user.role.code, name: user.role.name },
      },
    });
    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Gagal mendaftarkan akun." }, { status: 500 });
  }
}

