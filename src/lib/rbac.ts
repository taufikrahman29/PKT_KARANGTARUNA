export interface CurrentUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  role: {
    id: string;
    code: string;
    name: string;
  };
  villageUnitId: string | null;
  villageUnit: {
    id: string;
    name: string;
    slug: string;
  } | null;
  permissions: string[];
}

export function hasPermission(user: CurrentUser | null, permissionCode: string): boolean {
  if (!user) return false;
  if (user.role.code === "SUPER_ADMIN") return true;
  return user.permissions.includes(permissionCode);
}

export function hasAnyRole(user: CurrentUser | null, roles: string[]): boolean {
  if (!user) return false;
  if (user.role.code === "SUPER_ADMIN") return true;
  return roles.includes(user.role.code);
}

