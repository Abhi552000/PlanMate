export const BACKLOG_TEXTS = {
  PAGE_TITLE: "Backlog Planning",
  PAGE_SUBTITLE:
    "Plan sprints, organize epics, and triage the project backlog.",
  BTN_CREATE_SPRINT: "Create Sprint",
  FILTER_EPICS: "Epics:",
  EPICS_FILTER_ALL: "All",
  BTN_NEW_EPIC: "New Epic",
  STATUS_ACTIVE: "Active",
  STATUS_COMPLETED: "Completed",
  STATUS_PLANNED: "Planned",
  LABEL_GOAL: "Goal",
  METRIC_ISSUES: "Issues",
  BTN_START_SPRINT: "Start Sprint",
  BTN_COMPLETE_SPRINT: "Complete Sprint",
  TOOLTIP_CLOSE_SPRINT: "Close Sprint",
  EMPTY_SPRINT_TASKS:
    "Drag issues here or use inline creator below to plan tasks.",
  INLINE_CREATOR_SAVE: "Save",
  BTN_CREATE_ISSUE: "Create Issue",
  HEADER_BACKLOG_ISSUES: "Backlog Issues",
  EMPTY_BACKLOG_TASKS:
    "No tasks inside backlog. Use inline creator below to add.",

  // Create Sprint Modal
  MODAL_NEW_SPRINT_TITLE: "New planned Sprint",
  LABEL_SPRINT_NAME: "Sprint Name",
  PLACEHOLDER_SPRINT_NAME: "e.g. Sprint 2",
  BTN_CANCEL: "Cancel",

  // Start Sprint Modal
  MODAL_START_SPRINT_TITLE: "Start Sprint",
  LABEL_START_DATE: "Start Date",
  LABEL_END_DATE: "End Date",
  LABEL_SPRINT_GOAL: "Sprint Goal",
  PLACEHOLDER_SPRINT_GOAL: "What is this sprint's objective?",
  BTN_START: "Start",

  // Close Sprint Modal
  MODAL_CLOSE_SPRINT_TITLE: "Close Sprint",
  MODAL_CLOSE_SPRINT_DESC:
    "Are you sure you want to close this Sprint? All incomplete tasks will return to the backlog.",

  // Create Epic Modal
  MODAL_CREATE_EPIC_TITLE: "Create Epic",
  LABEL_EPIC_NAME: "Epic Name",
  PLACEHOLDER_EPIC_NAME: "e.g. Mobile App Support",
  LABEL_THEME_COLOR: "Theme Color",
  LABEL_DESCRIPTION: "Description",
  PLACEHOLDER_EPIC_DESC: "Summary of epic's goal...",

  // Epic Color names
  COLOR_SKY: "Sky Blue",
  COLOR_EMERALD: "Emerald Green",
  COLOR_VIOLET: "Violet Purple",
  COLOR_AMBER: "Amber Yellow",
  COLOR_ROSE: "Rose Red",
  COLOR_INDIGO: "Indigo Blue",
};

export const ACTIVE_SPRINT_TEXTS = {
  LABEL_ACTIVE: "Active",
  LABEL_GOAL: "Goal",
  BTN_COMPLETE_SPRINT: "Complete Sprint",
  FILTER_LABEL: "Filters",
  BTN_ONLY_MY_ISSUES: "Only My Issues",
  BTN_HIGH_PRIORITY: "High Priority Only",
  GROUP_BY_LABEL: "Group by",
  BTN_EPIC_SWIMLANES: "Epic Swimlanes",
  SWIMLANE_EPIC: "Epic",
  SWIMLANE_ISSUES: "Issues",
  SWIMLANE_UNASSIGNED: "Issues without Epics",
  EMPTY_ACTIVE_SPRINT_TITLE: "No Active Sprint",
  EMPTY_ACTIVE_SPRINT_DESC:
    "Sprint boards display issues belonging to your team's current active sprint. Get started by planning in your backlog.",
  BTN_GO_TO_BACKLOG: "Go to Backlog",

  // Complete Sprint Confirm Modal
  MODAL_COMPLETE_SPRINT_TITLE: "Complete Sprint",
  MODAL_COMPLETE_SPRINT_DESC:
    "Are you sure you want to complete this Sprint? All incomplete tasks will return to the backlog.",
  BTN_CONFIRM: "Confirm",
  BTN_CANCEL: "Cancel",
};

export const AUTH_TEXTS = {
  // Login
  LOGIN_WELCOME: "Welcome Back",
  LOGIN_SUBTITLE: "Sign in to continue to PlanMate",
  LOGIN_INPUT_EMAIL: "Email",
  LOGIN_INPUT_PASSWORD: "Password",
  LOGIN_REMEMBER_ME: "Remember Me",
  LOGIN_BTN: "Login In",
  LOGIN_NO_ACCOUNT: "Don't have an account?",
  LOGIN_BTN_REQUEST: "Request Access",

  // Signup
  SIGNUP_TITLE: "Create Account",
  SIGNUP_SUBTITLE: "Join your organization's PlanMate workspace",
  SIGNUP_SUCCESS_DEFAULT: "Registration request submitted successfully!",
  SIGNUP_BTN_BACK: "Go to Login",
  SIGNUP_INPUT_NAME: "Full Name",
  SIGNUP_PLACEHOLDER_NAME: "John Doe",
  SIGNUP_INPUT_EMAIL: "Email Address",
  SIGNUP_PLACEHOLDER_EMAIL: "john@example.com",
  SIGNUP_INPUT_PASSWORD: "Password",
  SIGNUP_PLACEHOLDER_PASSWORD: "Minimum 8 characters",
  SIGNUP_INPUT_ORG: "Select Workspace Organization",
  SIGNUP_PLACEHOLDER_ORG: "Choose your company...",
  SIGNUP_BTN_SUBMIT: "Submit Access Request",
  SIGNUP_HAS_ACCOUNT: "Already have an account?",
  SIGNUP_BTN_LOGIN: "Log In",

  // Validation errors
  ERROR_FILL_DETAILS: "Please fill in all details, including organization.",
  ERROR_REGISTRATION_FAILED: "Registration failed. Please try again.",
};

import { Layers, ArrowDownCircle, Clock, Flame } from "lucide-react";

export const STATS_CONFIG = [
  {
    key: "total",
    label: "Total Tasks",
    icon: Layers,
    iconColor: "bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400",
    borderColor: "border-sky-200/80 dark:border-sky-800/60",
    valueKey: "total" as const,
  },
  {
    key: "lowPriority",
    label: "Low Priority",
    icon: ArrowDownCircle,
    iconColor: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400",
    borderColor: "border-emerald-200/80 dark:border-emerald-800/60",
    valueKey: "lowPriority" as const,
  },
  {
    key: "mediumPriority",
    label: "Medium Priority",
    icon: Clock,
    iconColor: "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400",
    borderColor: "border-amber-200/80 dark:border-amber-800/60",
    valueKey: "mediumPriority" as const,
  },
  {
    key: "highPriority",
    label: "High Priority",
    icon: Flame,
    iconColor: "bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400",
    borderColor: "border-rose-200/80 dark:border-rose-800/60",
    valueKey: "highPriority" as const,
  },
];

export const EPIC_COLORS: Record<string, string> = {
  sky: "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800",
  emerald: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
  violet: "bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-850",
  amber: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
  rose: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-850",
  indigo: "bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800",
};

export const CALENDAR_TEXTS = {
  MONTH_NAMES: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  WEEKDAY_NAMES: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};

export const KANBAN_TEXTS = {
  NO_ISSUES: "No issues in this status",
  LOADING_BOARD: "Loading board tasks...",
  LOADING_ANALYTICS: "Loading analytics...",
  TOTAL_ISSUES: "Total Issues",
};

export const CALENDAR_UI_TEXTS = {
  NO_TASKS_SCHEDULED: "No tasks scheduled for this day.",
  ALL_TASKS_DEADLINES: "All tasks have deadlines!",
  ADD_TASK_FOR_DAY: "Add task for this day",
  INBOX_TITLE: "Unscheduled Tasks",
  INBOX_SUBTITLE: "Inbox",
};

export const REPORT_TABLE_TEXTS = {
  COL_KEY: "Work item key",
  COL_TYPE: "Work type",
  COL_PRIORITY: "Work item priority",
  COL_SUMMARY: "Issue summary",
  COL_STATUS: "Status",
  COL_ASSIGNEE: "Assignee",
  EMPTY_REPORTS: "No work items match your report filter criteria",
  BTN_EXPORT_CSV: "Export CSV",
  TITLE: "Work item details",
  SUBTITLE: "Inspect all underlying tasks matching current filters",
};

export const ORG_MEMBERS_TEXTS = {
  COL_NAME: "User Name",
  COL_EMAIL: "Email",
  COL_ROLE: "Role",
  COL_SOLVED: "Solved Tickets",
  COL_STATUS: "Access Status",
  COL_ACTIONS: "Actions",
  EMPTY_MEMBERS: "No members found",
  FILTER_ALL_ROLES: "All",
  FILTER_ORG_ADMIN: "Org Admin",
  FILTER_MEMBER: "Member",
  FILTER_ALL_STATUSES: "All",
  FILTER_ACTIVE: "Approved (Active)",
  FILTER_PENDING: "Pending Approval",
  FILTER_REJECTED: "Access Rejected",
  LABEL_SOLVED: "Solved",
};

export const ORG_ACCESS_MODAL_TEXTS = {
  TITLE_GRANT: "Grant / Restore Workspace Access",
  TITLE_DEACTIVATE: "Deactivate User Access",
  DESC_GRANT_PREFIX: "Are you sure you want to grant and restore workspace privileges for",
  DESC_DEACTIVATE_PREFIX: "Please provide a reason or administrative note for deactivating",
};

export const PAGINATION_TEXTS = {
  PREVIOUS: "Previous",
  NEXT: "Next",
  SHOWING: "Showing",
  TO: "to",
  OF: "of",
  PAGE: "Page",
  RESULTS: "results",
};

export const SUBSCRIPTION_EXPIRED_TEXTS = {
  MODAL_BADGE: "Subscription Expired",
  MODAL_TITLE: "Plan Renewal Required",
  MODAL_DESCRIPTION:
    "Your organization workspace plan has expired. Project boards, backlogs, sprints, and reports are safely preserved, but board operations are suspended until your subscription is renewed.",
  BTN_RENEW_PLAN: "Renew Subscription",
  BTN_GO_PROFILE: "Account Settings",
  PLAN_LABEL: "Previous Plan",
  STATUS_LABEL: "Status",
  STATUS_EXPIRED: "Expired",
  SIDEBAR_LOCKED_TOOLTIP: "Plan expired — renewal required",
  BILLING_EXPIRED_BANNER_TITLE: "Your workspace plan is currently expired",
  BILLING_EXPIRED_BANNER_DESC:
    "Select a plan below and renew your subscription to instantly unlock all workspace features, boards, and team access.",
  MEMBER_LOGIN_TITLE: "Workspace Subscription Inactive",
  MEMBER_LOGIN_SUBTITLE:
    "Your organization's subscription has expired. Please contact your workspace administrator to renew the plan and restore access.",
  MEMBER_ADMIN_CONTACT_TITLE: "Workspace Administrator:",
  MEMBER_DISMISS: "Dismiss",
};

export const WORKSPACE_SETTINGS_TEXTS = {
  // Page Header
  PAGE_TITLE: "Workspace Settings",
  PAGE_SUBTITLE: "Manage your workspace details, workflow, and board settings.",

  // Workspace Branding
  BRANDING_TITLE: "Workspace Branding",
  BRANDING_DESC: "Set your workspace name and details",
  BTN_SAVE_CHANGES: "Save Changes",
  LABEL_WORKSPACE_NAME: "Workspace Name",
  PLACEHOLDER_WORKSPACE_NAME: "e.g. Acme Corp",
  LABEL_DESCRIPTION: "Description",
  PLACEHOLDER_DESCRIPTION: "Briefly describe what your team works on...",

  // Required Fields
  REQUIRED_FIELDS_TITLE: "Required Fields",
  REQUIRED_FIELDS_DESC: "Always active on every task",
  BADGE_REQUIRED: "Required",
  FIELD_TITLE_NAME: "Title",
  FIELD_TITLE_DESC: "Name of the task",
  FIELD_STATUS_NAME: "Status",
  FIELD_STATUS_DESC: "Progress state",
  FIELD_PRIORITY_NAME: "Priority",
  FIELD_PRIORITY_DESC: "Urgency level",
  FIELD_ASSIGNEE_NAME: "Assignee",
  FIELD_ASSIGNEE_DESC: "Assigned member",

  // Statuses & Priorities
  STATUSES_PRIORITIES_TITLE: "Statuses & Priorities",
  STATUSES_PRIORITIES_DESC: "Manage workflow stages and priority levels",
  STATUSES_SECTION_TITLE: "Statuses",
  STATUS_INPUT_PLACEHOLDER: "Add a status (e.g. In Review)",
  BTN_ADD_STATUS: "Add Status",
  LABEL_ACTIVE_STATUSES: "Active Statuses",
  PRIORITIES_SECTION_TITLE: "Priorities",
  PRIORITY_INPUT_PLACEHOLDER: "Add a priority (e.g. Urgent)",
  BTN_ADD_PRIORITY: "Add Priority",
  LABEL_ACTIVE_PRIORITIES: "Active Priorities",

  // Board Features
  BOARD_FEATURES_TITLE: "Board Features",
  BOARD_FEATURES_DESC: "Turn extra task tools on or off",
  FEATURE_STORY_POINTS_LABEL: "Story Points",
  FEATURE_STORY_POINTS_DESC: "Estimate task effort with points.",
  FEATURE_TIME_TRACKING_LABEL: "Time Tracking",
  FEATURE_TIME_TRACKING_DESC: "Log hours and track time spent on tasks.",
  FEATURE_DUE_DATES_LABEL: "Due Dates",
  FEATURE_DUE_DATES_DESC: "Set target dates and track deadlines.",
  FEATURE_LABELS_LABEL: "Labels",
  FEATURE_LABELS_DESC: "Tag tasks to organize and filter.",
  FEATURE_SUBTASKS_LABEL: "Subtasks",
  FEATURE_SUBTASKS_DESC: "Break tasks into smaller checklist items.",
  FEATURE_TASK_LINKING_LABEL: "Task Linking",
  FEATURE_TASK_LINKING_DESC: "Link related, blocking, or duplicate tasks.",

  // Custom Fields
  CUSTOM_FIELDS_TITLE: "Custom Fields",
  CUSTOM_FIELDS_DESC: "Add extra details to your tasks",
  BTN_ADD_FIELD: "Add Field",
  EMPTY_CUSTOM_FIELDS: 'No custom fields yet. Click "Add Field" to create one.',

  // Add Custom Field Modal
  MODAL_ADD_FIELD_TITLE: "Add Custom Field",
  LABEL_FIELD_NAME: "Field Name",
  PLACEHOLDER_FIELD_NAME: "e.g. Client Name",
  LABEL_FIELD_TYPE: "Field Type",
  TYPE_TEXT: "Text",
  TYPE_NUMBER: "Number",
  TYPE_DROPDOWN: "Dropdown",
  TYPE_DATE: "Date",
  LABEL_DROPDOWN_OPTIONS: "Dropdown Options",
  PLACEHOLDER_DROPDOWN_OPTION: "Add an option and press Add...",
  BTN_ADD_OPTION: "Add",
  NO_OPTIONS_YET: "No options added yet",
  LABEL_REQUIRE_FIELD: "Require this field on tasks",
  BTN_CANCEL: "Cancel",
  BTN_CLOSE: "Close",
  BTN_CREATE_FIELD: "Create Field",
  BTN_SAVING_FIELD: "Saving...",

  // Delete Custom Field Modal
  MODAL_DELETE_FIELD_TITLE: "Remove Custom Field",
  BTN_REMOVE_FIELD: "Remove Field",
  BTN_REMOVING_FIELD: "Removing...",

  // Delete Priority Modal
  MODAL_DELETE_PRIORITY_TITLE: "Delete Priority",
  CHECKING_TASKS: "Checking workspace tasks...",
  BTN_DELETE_PRIORITY: "Delete Priority",
  BTN_DELETING_PRIORITY: "Deleting...",

  // Delete Status Modal
  MODAL_DELETE_STATUS_TITLE: "Delete Status",
  BTN_DELETE_STATUS: "Delete Status",
  BTN_DELETING_STATUS: "Deleting...",

  // Environment Boards & Workflows Panel
  BOARDS_PANEL_TITLE: "Environment Boards & Workflows",
  SEARCH_BOARDS_PLACEHOLDER: "Search boards...",
  BTN_ADD_BOARD: "Add Board",
  TOOLTIP_MODIFY_BOARD: (name: string) => `Modify "${name}" details`,
  TOOLTIP_DELETE_BOARD: (name: string) => `Delete board "${name}"`,
  ARIA_MODIFY_BOARD: "Modify Board Details",
  ARIA_DELETE_BOARD: "Delete Board",

  // Create Board Modal
  MODAL_CREATE_BOARD_TITLE: "Create New Board",
  LABEL_BOARD_NAME: "Board Name",
  PLACEHOLDER_BOARD_NAME: "Enter board name",
  LABEL_BOARD_KEY: "Board Key",
  PLACEHOLDER_BOARD_KEY: "Enter board key",
  BTN_CREATE_BOARD: "Create Board",

  // Modify Board Modal
  MODAL_MODIFY_BOARD_TITLE: "Modify Board",
  LABEL_ENVIRONMENT: "Environment",
  BTN_SAVE_BOARD_CHANGES: "Save Changes",
};

export const BOARD_ENVIRONMENTS = [
  { value: "sit", label: "SIT", desc: "System Integration Testing" },
  { value: "uat", label: "UAT", desc: "User Acceptance Testing" },
  { value: "development", label: "DEV", desc: "Development & Engineering" },
  { value: "staging", label: "STAGING", desc: "Pre-production Mirror" },
  { value: "production", label: "PROD", desc: "Live Customer Environment" },
  { value: "other", label: "OTHER", desc: "Custom Environment" },
] as const;

export const COMMON_UI_TEXTS = {
  SEARCH_PLACEHOLDER: "Search...",
  CLEAR_SEARCH: "Clear search",
};

export const TASK_MODAL_TEXTS = {
  TITLE_SUBTASK: "Sub-task Detail",
  TITLE_EDIT: "Edit Issue",
  TITLE_CREATE: "Create New Issue",
  PARENT_ISSUE_PREFIX: "← Parent Issue:",
  COPY_TICKET_LINK: (link: string) => `Click to copy ticket link (${link})`,
  TICKET_LINK_COPIED: (link: string) => `Copied ticket link (${link})`,
  OPEN_FULL_PAGE: "Open full page",
  CLOSE: "Close",

  // General Form
  LABEL_SUMMARY: "Summary",
  PLACEHOLDER_SUMMARY: "Provide a brief summary of the issue",
  LABEL_DESCRIPTION: "Description",
  PLACEHOLDER_DESCRIPTION:
    "Add details about this issue... Type @ to mention team members",

  // Footer Buttons
  BTN_CANCEL: "Cancel",
  BTN_SAVING: "Saving...",
  BTN_SAVE_SUBTASK: "Save Sub-task",
  BTN_SAVE_CHANGES: "Save Changes",
  BTN_CREATE_ISSUE: "Create Issue",
};


export const AUDIT_TYPES = [
  { label: "All Activities", value: "all" },
  { label: "Ticket Created", value: "ticket_created" },
  { label: "Ticket Updated", value: "ticket_updated" },
  { label: "Ticket Assigned", value: "ticket_assigned" },
  { label: "Ticket Deleted", value: "ticket_deleted" },
  { label: "Comment Added", value: "comment_added" },
  { label: "Worklog Added", value: "worklog_added" },
  { label: "Role Assigned", value: "role_assigned" },
  { label: "Bulk Role Assigned", value: "bulk_role_assigned" },
  { label: "Role Created", value: "role_created" },
  { label: "Role Updated", value: "role_updated" },
  { label: "Role Deleted", value: "role_deleted" },
];

export const AUDIT_LOGS_TEXTS = {
  TITLE: "Audit Logs",
  SUBTITLE: "Track all organization activity and generate reports (up to 1 month)",
  ERR_DATE_ORDER: "From date cannot be after To date",
  ERR_DATE_MAX_RANGE: "Date range cannot exceed 1 month (31 days)",
  ERR_FETCH_FAILED: "Failed to load audit logs",
  INFO_NO_LOGS_EXPORT: "No audit logs to export",
  EXPORT_EXCEL: "Export Excel",
  EXPORT_PDF: "Export PDF",
  FILTER_AUDIT_TYPE: "Audit Type",
  FILTER_FROM_DATE: "From Date",
  FILTER_TO_DATE: "To Date",
  FILTER_SEARCH: "Search",
  FILTER_SEARCH_PLACEHOLDER: "Filter by actor, target, or details...",
  EMPTY_MESSAGE: "No audit logs found. Try adjusting the audit type, date range, or search filter.",
  COL_DATE_TIME: "Date & Time",
  COL_ACTOR: "Actor",
  COL_AUDIT_TYPE: "Audit Type",
  COL_TARGET: "Target",
  COL_DETAILS: "Details",
  CSV_HEADERS: ["Date & Time", "Actor", "Actor Email", "Audit Type", "Target", "Details"],
};

export const WORKLOAD_REPORT_TEXTS = {
  TITLE: "Team Workload",
  SEARCH_PLACEHOLDER: "Search member...",
  EMPTY_MESSAGE: "No workload data found for the selected filters.",
  ERR_FETCH: "Failed to load team workload",
  BTN_EXCEL: "Excel",
  BTN_PDF: "PDF",
  HEADERS: ["Member", "Assigned", "Completed", "Story Points", "Est. Hours", "Logged Hours", "Completion"],
  CSV_HEADERS: ["Member", "Assigned", "Completed", "Story Points", "Est. Hours", "Logged Hours", "Completion %"],
};

export const VELOCITY_REPORT_TEXTS = {
  TITLE: "Sprint Velocity",
  SEARCH_PLACEHOLDER: "Search sprint...",
  EMPTY_MESSAGE: "No sprint velocity data found for the selected filters.",
  ERR_FETCH: "Failed to load sprint velocity",
  BTN_EXCEL: "Excel",
  BTN_PDF: "PDF",
  HEADERS: ["Sprint", "Status", "Tasks", "Completed", "Planned Points", "Completed Points", "Velocity %"],
  STATUS_OPTIONS: [
    { label: "All Statuses", value: "all" },
    { label: "Active", value: "active" },
    { label: "Completed", value: "completed" },
    { label: "Planned", value: "planned" },
    { label: "Backlog", value: "backlog" },
  ],
};

export const REPORT_DRAWER_TEXTS = {
  CLOSE_TITLE: "Close drawer",
  EMPTY_MESSAGE: "No matching work items found",
  OPEN_PREVIEW: "Open preview panel",
  DEFAULT_TYPE: "Task",
  DEFAULT_PRIORITY: "Low",
  STATUS_DONE: "Done",
  STATUS_TODO: "To Do",
};

export const ROLE_MANAGEMENT_TEXTS = {
  ERR_LOAD_ROLES: "Failed to load roles",
  ERR_SAVE_ROLE: "Failed to save role",
  BTN_SAVING: "Saving...",
  BTN_SAVE_PERMISSIONS: "Save Permissions",
  BTN_MEMBER_PRESET: "Member",
};

export const REPORT_WORK_ITEM_EXTRA_TEXTS = {
  SEARCH_PLACEHOLDER: "Filter summary or key...",
  EXPORT_TITLE: "Export report to CSV",
  FILTER_TYPE_LABEL: "Type",
  FILTER_PRIORITY_LABEL: "Priority",
};

export const ORG_MEMBERS_BULK_TEXTS = {
  DEFAULT_MEMBER_OPTION: "Member",
  BTN_APPLY_ROLE: "Apply Role",
  BTN_CLEAR: "Clear",
};

export const CONFIRM_DELETE_TEXTS = {
  TASK_PREFIX: "Are you sure you want to delete task",
  TASK_SUFFIX: "? This action cannot be undone.",
  STATUS_PREFIX: "Are you sure you want to delete status",
  STATUS_SUFFIX: "? Tasks currently in this status will fall back to their default workflow. This action cannot be undone.",
  PRIORITY_PREFIX: "Are you sure you want to delete priority",
  PRIORITY_SUFFIX: "? This priority will no longer be selectable.",
  WORKLOG_MESSAGE: "Are you sure you want to delete this work log entry? This action cannot be undone.",
  ROLE: (name: string) => `Are you sure you want to delete role "${name}"?`,
};

export const PROFILE_TEXTS = {
  TITLE: "Account Settings",
  SUBTITLE: "Manage your profile information and password.",
  BTN_SIGN_OUT: "Sign Out",
  SECTION_PROFILE_TITLE: "Profile",
  SECTION_PROFILE_DESC: "Update your display name and review your account email.",
  LABEL_NAME: "Full Name",
  PLACEHOLDER_NAME: "Enter your full name",
  LABEL_EMAIL: "Email Address",
  BADGE_READONLY: "Read-only",
  EMAIL_HELPER: "Managed by your organization.",
  BTN_SAVE: "Save Changes",
  BTN_SAVING: "Saving...",
  SECTION_SECURITY_TITLE: "Password",
  SECTION_SECURITY_DESC: "Change your password to keep your account secure.",
  LABEL_CURRENT_PASSWORD: "Current Password",
  PLACEHOLDER_CURRENT_PASSWORD: "Enter current password",
  LABEL_NEW_PASSWORD: "New Password",
  PLACEHOLDER_NEW_PASSWORD: "Minimum 8 characters",
  LABEL_CONFIRM_PASSWORD: "Confirm New Password",
  PLACEHOLDER_CONFIRM_PASSWORD: "Re-enter new password",
  BTN_UPDATE_PASSWORD: "Update Password",
  BTN_UPDATING: "Updating...",
  ERR_LOAD: "Failed to load profile details",
  ERR_LOAD_CATCH: "Unable to load the profile",
  ERR_NAME_EMPTY: "Full name cannot be empty",
  ERR_NAME_SHORT: "Full name must be at least 2 characters",
  ERR_PROFILE_UPDATE: "Profile update failed",
  SUCCESS_PROFILE: "Profile updated successfully",
  ERR_CURRENT_PWD: "Current password is required",
  ERR_NEW_PWD: "New password is required",
  ERR_NEW_PWD_SHORT: "New password must be at least 8 characters long",
  ERR_PWD_SAME: "New password must be different from current password",
  ERR_PWD_MISMATCH: "New password and confirm password do not match",
  ERR_PWD_UPDATE: "Password change failed",
  SUCCESS_PWD: "Password changed successfully",
  SECTION_ACCOUNT_TITLE: "Account",
  SECTION_ACCOUNT_DESC: "Your workspace membership, role, and account details.",
  LABEL_WORKSPACE: "Workspace",
  LABEL_ROLE: "Role",
  LABEL_STATUS: "Status",
  LABEL_MEMBER_SINCE: "Member Since",
  ROLE_SYSTEM_ADMIN: "System Admin",
  ROLE_ORG_ADMIN: "Org Admin",
  ROLE_MEMBER: "Member",
  STATUS_ACTIVE: "Active",
  STATUS_PENDING: "Pending",
  STATUS_INACTIVE: "Inactive",
  FALLBACK_NA: "—",
};

export const COMMAND_PALETTE_TEXTS = {
  PLACEHOLDER: "Search tickets, pages, or actions...",
  TRIGGER_LABEL: "Search",
  GROUP_PAGES: "Pages",
  GROUP_ACTIONS: "Actions",
  GROUP_TICKETS: "Tickets",
  EMPTY_RESULTS: "No matching results found.",
  LOADING_TICKETS: "Searching tickets...",
  ACTION_TOGGLE_THEME: "Toggle Dark / Light Mode",
  FOOTER_NAVIGATE: "Navigate",
  FOOTER_OPEN: "Open",
  FOOTER_CLOSE: "Close",
};

export const ATTACHMENTS_TEXTS = {
  TITLE: "Attachments",
  BTN_UPLOAD: "Upload File",
  BTN_UPLOADING: "Uploading...",
  EMPTY_MESSAGE: "No attachments yet. Upload images, videos, PDFs, or documents (max 10 MB).",
  ERR_FILE_SIZE: "File size cannot exceed 10 MB",
  ERR_UPLOAD: "Failed to upload attachment",
  ERR_DELETE: "Failed to delete attachment",
  SUCCESS_UPLOAD: "Attachment uploaded",
  SUCCESS_DELETE: "Attachment deleted",
  TOOLTIP_PREVIEW: "Preview",
  TOOLTIP_OPEN: "Open / Download",
  TOOLTIP_DELETE: "Delete attachment",
  BTN_DOWNLOAD: "Download",
  BTN_CLOSE: "Close",
  NO_PREVIEW: "Preview not available for this file type.",
  MODAL_PREV: "Previous attachment",
  MODAL_NEXT: "Next attachment",
};

export const COMMENTS_TEXTS = {
  PLACEHOLDER: "Write a comment... (paste or attach images)",
  BTN_POST: "Post",
  BTN_ADD_IMAGE: "Attach image",
  BTN_DELETE: "Delete comment",
  BTN_REMOVE_IMAGE: "Remove image",
  EMPTY_MESSAGE: "No comments yet. Start the conversation!",
  UNKNOWN_USER: "Unknown User",
  ERR_IMAGE_TYPE: "Only image files are supported in comments",
  ERR_IMAGE_SIZE: "Each image must be 5 MB or smaller",
  ERR_MAX_IMAGES: "You can attach up to 5 images per comment",
  ERR_IMAGE_READ: "Failed to read selected image",
  BTN_CLOSE_PREVIEW: "Close",
};

export const RICH_EDITOR_TEXTS = {
  BOLD: "Bold",
  ITALIC: "Italic",
  UNDERLINE: "Underline",
  STRIKE: "Strikethrough",
  HEADING: "Heading",
  BULLET_LIST: "Bullet list",
  NUMBERED_LIST: "Numbered list",
  QUOTE: "Quote",
  CODE: "Code block",
  LINK: "Insert link",
  CLEAR: "Clear formatting",
  ATTACH_IMAGE: "Attach image",
  LINK_PROMPT: "Enter URL (https://...)",
  MENTION_HEADER: "Mention Member",
  DESCRIPTION_LABEL: "Description",
  DESCRIPTION_PLACEHOLDER: "Add a detailed description... Type @ to mention team members",
  DESCRIPTION_EMPTY: "Add a description...",
  BTN_SAVE: "Save",
  BTN_CANCEL: "Cancel",
  BTN_EDIT: "Edit",
};

export const GITHUB_DEV_TEXTS = {
  TITLE: "Development",
  BRANCH_SUGGESTION_LABEL: "Suggested Branch",
  BTN_COPY_BRANCH: "Copy branch",
  BTN_COPY_COMMAND: "Copy checkout command",
  COPIED_BRANCH: "Branch name copied",
  COPIED_COMMAND: "Git command copied",
  TAB_BRANCHES: "Branches",
  TAB_COMMITS: "Commits",
  TAB_PRS: "Pull Requests",
  EMPTY_ACTIVITY: "No GitHub activity linked yet. Include the ticket key in branch names, commits, or PR titles.",
  PR_OPEN: "Open",
  PR_MERGED: "Merged",
  PR_CLOSED: "Closed",
  BTN_VIEW_DETAILS: "View GitHub activity",
  BTN_HIDE_DETAILS: "Hide",
};

export const GITHUB_SETTINGS_TEXTS = {
  TITLE: "GitHub Integration",
  SUBTITLE: "Connect GitHub webhooks to link branches, commits, and pull requests to tickets.",
  LABEL_ENABLE: "Enable GitHub webhook sync",
  LABEL_GITHUB_ACCOUNT: "GitHub Organization / Account",
  PLACEHOLDER_GITHUB_ACCOUNT: "e.g. acme-corp or @username",
  LABEL_AUTO_TRANSITION: "Auto-move ticket status",
  DESC_AUTO_TRANSITION: "Move tickets to In Progress when a branch/PR opens, and to Done when a PR merges.",
  LABEL_WEBHOOK_URL: "Webhook Payload URL",
  LABEL_WEBHOOK_SECRET: "Webhook Secret",
  LABEL_REPOS: "Allowed Repositories (optional)",
  PLACEHOLDER_REPOS: "owner/repo-one, owner/repo-two",
  HELPER_REPOS: "Leave blank to accept events from any repository with a valid secret.",
  LABEL_EVENTS: "Subscribe to GitHub events: Branch or tag creation, Pushes, Pull requests",
  BTN_SAVE: "Save GitHub Settings",
  BTN_SAVING: "Saving...",
  BTN_COPY: "Copy",
  BTN_REGENERATE: "Regenerate Secret",
  COPIED_URL: "Webhook URL copied",
  COPIED_SECRET: "Webhook secret copied",
  SUCCESS_SAVE: "GitHub integration settings saved",
  ERR_LOAD: "Failed to load GitHub integration settings",
  ERR_SAVE: "Failed to save GitHub integration settings",
  LAST_EVENT_PREFIX: "Last event:",
  NO_EVENTS_YET: "No webhook events received yet",
};
