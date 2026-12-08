import { HttpStatus } from "../constants/httpStatus.js";

/**
 * Helper to check if a user has a specific permission
 * @param {object} user - req.user
 * @param {string} resource
 * @param {string} action
 * @returns {boolean}
 */
export const hasPermission = (user, resource, action) => {
  if (!user) return false;
  if (user.role === "system_admin" || user.role === "org_admin") {
    return true;
  }
  if (user.customRole && user.customRole.permissions) {
    const resourcePerms = user.customRole.permissions[resource];
    return Boolean(resourcePerms && resourcePerms[action] === true);
  }
  const defaultPermissions = {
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
  return defaultPermissions[resource]?.[action] === true;
};

/**
 * RBAC permission check middleware
 * @param {string} resource - "tickets" | "boards" | "sprints" | "team" | "settings" | "roles" | "timeTracking"
 * @param {string} action - "create" | "view" | "edit" | "delete" | "manage" | "invite" | "approve" | "remove" | "viewOwn" | "viewAll"
 */
export const checkPermission = (resource, action) => {
  return (req, res, next) => {
    const user = req.user;
    if (!user) {
      return res
        .status(HttpStatus.UNAUTHORIZED)
        .json({ success: false, message: "Unauthorized" });
    }

    if (hasPermission(user, resource, action)) {
      return next();
    }

    // For timeTracking, viewAll also grants viewOwn
    if (resource === "timeTracking" && action === "viewOwn" && hasPermission(user, "timeTracking", "viewAll")) {
      return next();
    }

    return res.status(HttpStatus.FORBIDDEN).json({
      success: false,
      message: `Access denied. Your role does not have permission to ${action} ${resource}.`,
    });
  };
};
