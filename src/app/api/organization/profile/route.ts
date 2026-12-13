import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { getClientIp, recordAuditLog } from "@/lib/security";

export async function GET() {
  const profile = await prisma.organizationProfile.findUnique({
    where: { id: "main" },
  });
  return NextResponse.json({ profile });
}

const profileSchema = z.object({
  name: z.string().min(3).optional(),
  tagline: z.string().min(3).optional(),
  subTagline: z.string().optional(),
  heroTitle: z.string().optional(),
  heroSubtitle: z.string().optional(),
  heroImageUrl: z.string().nullable().optional(),
  logoUrl: z.string().nullable().optional(),
  chairpersonName: z.string().optional(),
  chairpersonTitle: z.string().optional(),
  chairpersonPhoto: z.string().nullable().optional(),
  chairpersonWelcome: z.string().optional(),
  shortProfile: z.string().optional(),
  history: z.string().optional(),
  vision: z.string().optional(),
  mission: z.string().optional(),
  objectives: z.string().optional(),
  dutiesAndFunctions: z.string().optional(),
  workPrograms: z.string().optional(),
  orgIdentity: z.string().optional(),
  workArea: z.string().optional(),
  address: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  whatsappAdmin: z.string().optional(),
  whatsappAntarKarta: z.string().optional(),
  instagramUrl: z.string().nullable().optional(),
  facebookUrl: z.string().nullable().optional(),
  youtubeUrl: z.string().nullable().optional(),
  tiktokUrl: z.string().nullable().optional(),
  antarBaseRatePer3Km: z.number().int().min(1000).optional(),
  antarFreeWeightKg: z.number().int().min(1).optional(),
  antarExtraPerKg: z.number().int().min(0).optional(),
  antarPoskoInfo: z.string().optional(),
});

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (!hasPermission(user, "org:manage") && !hasPermission(user, "settings:manage") && !hasPermission(user, "antarkarta:manage"))) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data tidak valid." }, { status: 400 });
    }

    const updated = await prisma.organizationProfile.update({
      where: { id: "main" },
      data: parsed.data,
    });

    await recordAuditLog({
      userId: user.id,
      action: "UPDATE",
      entity: "OrganizationProfile",
      entityId: "main",
      details: "Memperbarui profil organisasi / pengaturan website",
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ profile: updated });
  } catch (err) {
    console.error("Update profile error:", err);
    return NextResponse.json({ error: "Gagal memperbarui profil organisasi." }, { status: 500 });
  }
}

