import React from "react";
import { IUser } from "./user";

export interface IHistoryEntry {
  _id?: string;
  field: string;
  oldValue: string;
  newValue: string;
  updatedBy: {
    _id: string;
    name: string;
    email: string;
  } | any;
  updatedAt: string | Date;
}

export interface ISubtask {
  _id?: string;
  title: string;
  completed: boolean;
  status?: string;
  description?: string;
  priority?: string;
  dueDate?: string | Date;
  storyPoints?: number;
  blockedBy?: any[];
  issueType?: string;
}

export interface ICommentImage {
  _id?: string;
  url: string;
  publicId: string;
  originalName?: string;
}

export interface IPendingCommentImage {
  fileData: string;
  fileName: string;
}

export interface ITaskComment {
  _id: string;
  text: string;
  images?: ICommentImage[];
  user: IUser;
  createdAt: string | Date;
}

export type LinkRelationType =
  | "blocks"
  | "is blocked by"
  | "blocked by"
  | "relates to"
  | "duplicates"
  | "is duplicated by"
  | "clones"
  | "is cloned by";

export interface ITaskLink {
  _id?: string;
  linkType: LinkRelationType | string;
  targetTask: ITask | string | any;
}

export interface IWorkLog {
  _id?: string;
  hoursSpent: number;
  description?: string;
  user: IUser | string;
  createdAt: string | Date;
}

export interface ITask {
  _id: string;
  id?: string;
  key?: string;
  title: string;
  description?: string;
  priority: "High" | "Medium" | "Low" | string;
  status: "To Do" | "In Progress" | "Done" | string;
  dueDate?: string | Date;
  completed: boolean | number | string;
  owner: IUser | string;
  reporter?: IUser | string | any;
  assignee?: IUser | string | any;
  labels?: string[];
  subtasks: ISubtask[];
  history: IHistoryEntry[];
  organization?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  storyPoints?: number;
  blockedBy?: any[];
  originalEstimate?: number;
  timeLogged?: number;
  workLogs?: IWorkLog[];
  issueType?: string;
  comments?: ITaskComment[];
  links?: ITaskLink[];
  sprint?: any;
  epic?: any;
  customFieldValues?: Record<string, any>;
  development?: ITaskDevelopment;
}

export interface INotification {
  _id: string;
  user: string;
  title: string;
  message: string;
  read: boolean;
  link?: string;
  createdAt: string | Date;
}

export interface TaskState {
  tasks: ITask[];
  statuses: string[];
  loading: boolean;
  error: string | null;
}

export interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskToEdit?: ITask | null;
  onSave?: (savedTask: ITask) => void;
  onLogout?: () => void;
  statuses?: string[];
}

export interface TaskFormGeneralProps {
  title: string;
  description: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  baseControlClasses: string;
  members: any[];
}

export interface TaskFormMetaProps {
  taskData: any;
  setTaskData: React.Dispatch<React.SetStateAction<any>>;
  statuses: string[];
  members: any[];
  sprints?: any[];
  epics?: any[];
  parentTask: any;
  today: string;
  baseControlClasses: string;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  priorities?: string[];
  boardFeatures?: any;
  customFields?: any[];
}

export interface TaskFormSubtasksProps {
  subtasks: any[];
  setTaskData: React.Dispatch<React.SetStateAction<any>>;
  newSubtaskTitle: string;
  setNewSubtaskTitle: (val: string) => void;
  editingSubtaskIdx: number | null;
  setEditingSubtaskIdx: (val: number | null) => void;
  editingSubtaskVal: string;
  setEditingSubtaskVal: (val: string) => void;
  statuses: string[];
  onOpenSubtaskDetail: (subtask: any, index: number) => void;
  onAddSubtask: () => void;
}

export interface TaskDetailsHeaderProps {
  isEditingSubtask: boolean;
  projectKey: string;
  issueKey?: string;
  issueType?: string;
  title: string;
  onTitleChange?: (newTitle: string) => void;
  subtaskIndex: number | null;
  onBackToParent: () => void;
  onBackToBoard: () => void;
  onSave?: () => void;
  saving?: boolean;
  isModal?: boolean;
  onClose?: () => void;
  onOpenFullPage?: () => void;
  onAddSubtaskClick?: () => void;
  onLinkIssueClick?: () => void;
}

export interface SubtaskListSectionProps {
  subtasks: any[];
  projectKey: string;
  newSubtaskTitle: string;
  setNewSubtaskTitle: (val: string) => void;
  editingSubtaskIdx: number | null;
  setEditingSubtaskIdx: (val: number | null) => void;
  editingSubtaskVal: string;
  setEditingSubtaskVal: (val: string) => void;
  statuses: string[];
  setParentTaskData: React.Dispatch<React.SetStateAction<any>>;
  onOpenSubtask: (index: number) => void;
  handleAddSubtask: () => void;
}

export interface ActivityTimelineSectionProps {
  history: any[];
}

export interface TaskDescriptionSectionProps {
  title: string;
  description: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSave?: () => void | Promise<void>;
  baseControlClasses: string;
  members: any[];
}

export interface TaskMetaSidebarProps {
  taskData: any;
  setTaskData: React.Dispatch<React.SetStateAction<any>>;
  statuses: string[];
  members: any[];
  isEditingSubtask: boolean;
  today: string;
  baseControlClasses: string;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  linkType: LinkRelationType | string;
  setLinkType: (val: any) => void;
  targetTaskId: string;
  setTargetTaskId: (val: string) => void;
  workspaceTasks: any[];
  linking: boolean;
  links: any[];
  onAddLink: (e: React.FormEvent) => void;
  onRemoveLink: (linkId: string) => void;
  createdAt?: string | Date;
  timeLogged?: number;
  onLogTimeClick?: () => void;
  priorities?: string[];
  boardFeatures?: any;
  customFields?: any[];
}

export interface CommentsSectionProps {
  comments: any[];
  commentText: string;
  setCommentText: (val: string) => void;
  commentImages?: IPendingCommentImage[];
  setCommentImages?: React.Dispatch<React.SetStateAction<IPendingCommentImage[]>>;
  addingComment: boolean;
  deletingCommentId: string | null;
  currentUser: any;
  onAddComment: (e: React.FormEvent) => void;
  onDeleteComment: (commentId: string) => void;
  members: any[];
}

export interface IWorkloadRow {
  id: string;
  name: string;
  email?: string;
  assigned: number;
  completed: number;
  storyPoints: number;
  estimatedHours: number;
  loggedHours: number;
}

export interface IVelocityRow {
  id: string;
  name: string;
  status: string;
  totalTasks: number;
  completedTasks: number;
  plannedPoints: number;
  completedPoints: number;
}

export interface ReportWorkloadViewProps {
  timeframe: "all" | "30d" | "7d" | string;
}

export interface ReportVelocityViewProps {
  timeframe: "all" | "30d" | "7d" | string;
}

export interface ReportTimeTrackingViewProps {
  timeframe: "all" | "30d" | "7d" | string;
  startDate?: string;
  endDate?: string;
  currentUser: any;
}

export interface UserWorklogSummary {
  userId: string;
  name: string;
  email: string;
  avatar?: string;
  role?: string;
  totalHours: number;
  taskCount: number;
  logCount: number;
  lastLoggedAt?: string;
}

export interface DetailedLogItem {
  taskId: string;
  taskKey: string;
  taskTitle: string;
  issueType: string;
  status: string;
  priority: string;
  originalEstimate: number;
  timeLogged: number;
  workLogId: string;
  hoursSpent: number;
  description: string;
  createdAt: string;
}

export interface UserAccordionState {
  loading: boolean;
  page: number;
  totalPages: number;
  totalCount: number;
  logs: DetailedLogItem[];
  error?: string;
}

export interface WorkLogsSectionProps {
  workLogs: IWorkLog[];
  originalEstimate?: number;
  timeLogged?: number;
  onLogWork: (hoursSpent: number, description?: string, date?: string) => Promise<void>;
  onDeleteWorkLog: (workLogId: string) => Promise<void>;
  loggingWork: boolean;
  deletingWorkLogId: string | null;
  currentUser: any;
  baseControlClasses: string;
}

export interface IAttachment {
  _id?: string;
  url: string;
  publicId: string;
  resourceType?: string;
  originalName: string;
  mimeType?: string;
  size?: number;
  uploadedBy?: { _id?: string; name?: string; email?: string } | string;
  createdAt?: string;
}

export interface AttachmentsSectionProps {
  taskId: string;
  attachments: IAttachment[];
  currentUser: any;
  onUpdated: (attachments: IAttachment[]) => void;
}

export interface IDevBranch {
  _id?: string;
  name: string;
  repo?: string;
  url?: string;
  createdAt?: string | Date;
}

export interface IDevCommit {
  _id?: string;
  sha: string;
  message?: string;
  author?: string;
  repo?: string;
  url?: string;
  timestamp?: string | Date;
}

export interface IDevPullRequest {
  _id?: string;
  number: number;
  title?: string;
  state?: string;
  merged?: boolean;
  author?: string;
  branch?: string;
  repo?: string;
  url?: string;
  updatedAt?: string | Date;
}

export interface ITaskDevelopment {
  branches?: IDevBranch[];
  commits?: IDevCommit[];
  pullRequests?: IDevPullRequest[];
}

export interface DevelopmentPanelProps {
  issueKey?: string;
  issueType?: string;
  title?: string;
  development?: ITaskDevelopment;
}
