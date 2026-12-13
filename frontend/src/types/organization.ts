import React from "react";
import { IUser } from "./user";

export interface IBoardFeatures {
  storyPoints?: boolean;
  timeTracking?: boolean;
  dueDates?: boolean;
  labels?: boolean;
  subtasks?: boolean;
  issueLinking?: boolean;
}

export interface ICustomField {
  id: string;
  name: string;
  type: "text" | "number" | "dropdown" | "date";
  options?: string[];
  required?: boolean;
}

export interface IOrganization {
  _id: string;
  name: string;
  description?: string;
  industry?: string;
  companySize?: string;
  website?: string;
  location?: string;
  phone?: string;
  owner?: string;
  taskCounter?: number;
  taskCount?: number;
  memberCount?: number;
  createdAt?: string;
  statuses?: string[];
  priorities?: string[];
  boardFeatures?: IBoardFeatures;
  customFields?: ICustomField[];
  isActive?: boolean;
  remark?: string;
  slug?: string;
  subscription?: IOrganizationSubscription;
  admin?: {
    _id: string;
    name: string;
    email: string;
  };
}

export interface IPlan {
  _id?: string;
  planId: string;
  name: string;
  price: number;
  currency: string;
  billingCycle: "monthly" | "yearly";
  maxMembers: number;
  description: string;
  features: string[];
  isPopular?: boolean;
  isActive?: boolean;
}

export interface IOrganizationSubscription {
  planId: string;
  planName: string;
  maxMembers: number;
  status: "active" | "cancelled" | "past_due" | "expired";
  billingCycle: string;
  amountPaid: number;
  currency: string;
  paymentMethod: string;
  transactionId?: string;
  subscribedAt: string;
  validUntil: string | null;
  isExpired?: boolean;
}

export interface ISubscriptionMetrics {
  activeMembersCount: number;
  activeMembers?: number;
  totalMembersCount: number;
  maxMembers: number;
  remainingSeats: number;
  usagePercent: number;
  isQuotaExceeded: boolean;
}

export interface SystemMetrics {
  totalPlatformUsers: number;
  totalPlatformTasks: number;
  totalOrganizations: number;
  activeOrganizations: number;
  inactiveOrganizations: number;
  dbStatus: string;
  nodeEnv: string;
}

export interface ExtendedUser extends IUser {
  solvedTasks?: number;
  createdAt?: string;
  solvedTasksCount?: number;
}

export interface OrgListTableProps {
  organizations: any[];
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  statusFilter: "all" | "active" | "inactive";
  setStatusFilter: (val: "all" | "active" | "inactive") => void;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  tableLoading?: boolean;
  togglingStatus: boolean;
  onToggleActive: (org: any) => void;
  onEditClick: (org: any) => void;
  onDeleteClick: (org: any) => void;
  onResetPasswordClick?: (org: any) => void;
  onInspectClick?: (org: any) => void;
  onExportCSV?: () => void;
}

export interface SysAdminHeaderProps {
  user: any;
  onLogout: () => void;
  onToggleMobileMenu?: () => void;
}

export interface OnboardOrgModalProps {
  isOpen: boolean;
  onClose: () => void;
  newOrg: any;
  setNewOrg: React.Dispatch<React.SetStateAction<any>>;
  onboardedResult: any;
  onboardSubmit: (e: React.FormEvent) => void;
  onboarding: boolean;
  copied: boolean;
  onCopyPassword: () => void;
}

export interface EditOrgModalProps {
  editingOrg: any;
  onClose: () => void;
  editForm: any;
  setEditForm: React.Dispatch<React.SetStateAction<any>>;
  updating: boolean;
  onUpdateSubmit: (e: React.FormEvent) => void;
}

export interface DeactivateOrgModalProps {
  deactivatingOrg: any;
  onClose: () => void;
  deactivateRemark: string;
  setDeactivateRemark: (val: string) => void;
  togglingStatus: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export interface DeleteOrgModalProps {
  deletingOrg: any | null;
  onClose: () => void;
  onConfirm: () => void;
  deleting?: boolean;
}

export interface AccessRemarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (remark: string, roleId?: string) => void;
  title: string;
  description: React.ReactNode;
  loading?: boolean;
  showRoleSelector?: boolean;
  availableRoles?: any[];
  defaultRoleId?: string;
}

export interface OrgMembersTableProps {
  teamUsers: any[];
  currentUser: any;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  togglingStatus: boolean;
  tableLoading?: boolean;
  onPageChange: (page: number) => void;
  onInspectUser: (user: any) => void;
  onUpdateUserStatusClick: (user: any, actionType: "activate" | "deactivate") => void;
  selectedStatus: string;
  onStatusChange: (status: string) => void;
  selectedRole: string;
  onRoleChange: (role: string) => void;
  searchQuery: string;
  onSearchChange: (search: string) => void;
  onResetFilters: () => void;
  availableRoles?: any[];
  onAssignRole?: (userId: string, roleId: string | null) => void;
  onBulkAssignRole?: (userIds: string[], roleId: string | null) => void;
}

export interface OrgAdminHeaderProps {
  orgName: string;
  onOnboardClick: () => void;
}

export interface OnboardMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  newMember: any;
  setNewMember: React.Dispatch<React.SetStateAction<any>>;
  addingMember: boolean;
  onAddMember: (e: React.FormEvent) => void;
  availableRoles?: any[];
}

export interface InspectingUserModalProps {
  inspectingUser: any;
  onClose: () => void;
}

export interface SystemAdminDashboardProps {
  onLogout: () => void;
  user: IUser | null;
}

export interface SubscriptionExpiredModalProps {
  planName?: string;
  onRenew: () => void;
  onManageAccount: () => void;
}

export interface IGitHubSettings {
  enabled: boolean;
  githubAccount: string;
  repos: string[];
  autoTransition: boolean;
  webhookSecret: string;
  webhookPath: string;
  lastWebhookAt: string | null;
  lastEvent: string;
}
