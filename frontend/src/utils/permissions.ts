import { IUser, IRolePermissions } from "../types";

const DEFAULT_PERMISSIONS: IRolePermissions = {
  tickets: { create: true, view: true, edit: true, delete: false },
  boards: { create: false, view: true, edit: false, delete: false },
  sprints: { create: false, view: true, manage: false, delete: false },
  team: { invite: false, view: true, approve: false, remove: false },
  settings: { view: false, edit: false },
  roles: { view: false, manage: false },
  timeTracking: { viewOwn: true, viewAll: false },
  auditLogs: { view: false, export: false },
  workload: { view: false },
  velocity: { view: false },
};

export const hasPermission = <R extends keyof IRolePermissions>(
  user: IUser | null | undefined,
  resource: R,
  action: keyof NonNullable<IRolePermissions[R]>
): boolean => {
  if (!user) return false;
  if (user.role === "system_admin" || user.role === "org_admin") {
    return true;
  }

  const customRole = user.customRole;
  if (customRole && typeof customRole === "object" && customRole.permissions) {
    const resourcePerms = customRole.permissions[resource];
    if (resourcePerms && (resourcePerms as Record<string, boolean>)[action as string] === true) {
      return true;
    }
    if (
      resource === "timeTracking" &&
      action === "viewOwn" &&
      customRole.permissions.timeTracking?.viewAll === true
    ) {
      return true;
    }
    return false;
  }

  const fallback = DEFAULT_PERMISSIONS[resource];
  return Boolean(fallback && (fallback as Record<string, boolean>)[action as string] === true);
};
