import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const updated = await prisma.organizationProfile.update({
      where: { id: "main" },
      data: { visitorCount: { increment: 1 } },
      select: { visitorCount: true },
    });
    return NextResponse.json({ visitorCount: updated.visitorCount });
  } catch {
    return NextResponse.json({ visitorCount: 0 });
  }
}

