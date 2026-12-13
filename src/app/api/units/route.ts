import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const units = await prisma.villageUnit.findMany({
    include: {
      village: true,
      _count: {
        select: {
          articles: { where: { status: "APPROVED" } },
          galleries: { where: { status: "APPROVED" } },
          events: { where: { status: "APPROVED" } },
          members: { where: { isActive: true } },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ units });
}

