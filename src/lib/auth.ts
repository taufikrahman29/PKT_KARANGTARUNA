import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import type { CurrentUser } from "./rbac";

export { hasPermission, hasAnyRole } from "./rbac";
export type { CurrentUser } from "./rbac";

export const SESSION_COOKIE_NAME = "karta_session";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || "karta-cikancung-dev-secret-2026-change-me";
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  userId: string;
  username: string;
  roleCode: string;
  villageUnitId: string | null;
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.userId || !payload.roleCode) return null;
    return {
      userId: String(payload.userId),
      username: String(payload.username),
      roleCode: String(payload.roleCode),
      villageUnitId: payload.villageUnitId ? String(payload.villageUnitId) : null,
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifySessionToken(token);
    if (!payload) return null;

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
        villageUnit: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    if (!user || !user.isActive) return null;

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
      role: {
        id: user.role.id,
        code: user.role.code,
        name: user.role.name,
      },
      villageUnitId: user.villageUnitId,
      villageUnit: user.villageUnit,
      permissions: user.role.permissions.map((rp) => rp.permission.code),
    };
  } catch {
    return null;
  }
}

