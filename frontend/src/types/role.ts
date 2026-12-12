export interface IRolePermissions {
  tickets: {
    create: boolean;
    view: boolean;
    edit: boolean;
    delete: boolean;
  };
  boards: {
    create: boolean;
    view: boolean;
    edit: boolean;
    delete: boolean;
  };
  sprints: {
    create: boolean;
    view: boolean;
    manage: boolean;
    delete: boolean;
  };
  team: {
    invite: boolean;
    view: boolean;
    approve: boolean;
    remove: boolean;
  };
  settings: {
    view: boolean;
    edit: boolean;
  };
  roles: {
    view: boolean;
    manage: boolean;
  };
  timeTracking?: {
    viewOwn: boolean;
    viewAll: boolean;
  };
  auditLogs?: {
    view: boolean;
    export: boolean;
  };
  workload?: {
    view: boolean;
  };
  velocity?: {
    view: boolean;
  };
}

export interface IRole {
  _id: string;
  name: string;
  description?: string;
  organization: string;
  isSystemDefault: boolean;
  permissions: IRolePermissions;
  assignedUserCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface IAuditLog {
  _id: string;
  actor?: { _id?: string; name?: string; email?: string };
  action: string;
  targetType?: string;
  targetName?: string;
  details?: string;
  createdAt: string;
}

export interface IResourceRow {
  key: keyof IRolePermissions;
  label: string;
  description: string;
  actions: {
    create?: string;
    view?: string;
    edit?: string;
    delete?: string;
  };
}
