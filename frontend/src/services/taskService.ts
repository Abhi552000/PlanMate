import axiosInstance from "../config";
import { API_ROUTES } from "../constants/routes";

export const taskService = {
  getTasks: async (params?: URLSearchParams) => {
    const url = params ? `${API_ROUTES.TASKS.BASE}?${params.toString()}` : API_ROUTES.TASKS.BASE;
    const { data } = await axiosInstance.get(url);
    return data;
  },
  getTaskById: async (id: string) => {
    const { data } = await axiosInstance.get(API_ROUTES.TASKS.BY_ID(id));
    return data;
  },
  createTask: async (taskData: any) => {
    const { data } = await axiosInstance.post(API_ROUTES.TASKS.BASE, taskData);
    return data;
  },
  updateTask: async (id: string, taskData: any) => {
    const { data } = await axiosInstance.put(API_ROUTES.TASKS.BY_ID(id), taskData);
    return data;
  },
  deleteTask: async (id: string) => {
    const { data } = await axiosInstance.delete(API_ROUTES.TASKS.BY_ID(id));
    return data;
  },
  getAnalytics: async () => {
    const { data } = await axiosInstance.get(API_ROUTES.TASKS.ANALYTICS);
    return data;
  },
  addComment: async (
    id: string,
    text: string,
    images?: { fileData: string; fileName: string }[]
  ) => {
    const { data } = await axiosInstance.post(API_ROUTES.TASKS.ADD_COMMENT(id), {
      text,
      images,
    });
    return data;
  },
  deleteComment: async (id: string, commentId: string) => {
    const { data } = await axiosInstance.delete(API_ROUTES.TASKS.DELETE_COMMENT(id, commentId));
    return data;
  },
  logWork: async (id: string, hoursSpent: number, description?: string, date?: string) => {
    const { data } = await axiosInstance.post(API_ROUTES.TASKS.LOG_WORK(id), {
      hoursSpent,
      description,
      date,
    });
    return data;
  },
  deleteWorkLog: async (id: string, workLogId: string) => {
    const { data } = await axiosInstance.delete(
      API_ROUTES.TASKS.DELETE_WORKLOG(id, workLogId)
    );
    return data;
  },
  getUserWorklogSummaries: async (params?: URLSearchParams) => {
    const url = params
      ? `${API_ROUTES.TASKS.WORKLOG_USERS}?${params.toString()}`
      : API_ROUTES.TASKS.WORKLOG_USERS;
    const { data } = await axiosInstance.get(url);
    return data;
  },
  getUserDetailedWorklogs: async (userId: string, params?: URLSearchParams) => {
    const url = params
      ? `${API_ROUTES.TASKS.WORKLOG_USER_DETAILS(userId)}?${params.toString()}`
      : API_ROUTES.TASKS.WORKLOG_USER_DETAILS(userId);
    const { data } = await axiosInstance.get(url);
    return data;
  },
  exportWorklogs: async (params?: URLSearchParams) => {
    const url = params
      ? `${API_ROUTES.TASKS.WORKLOG_EXPORT}?${params.toString()}`
      : API_ROUTES.TASKS.WORKLOG_EXPORT;
    const { data } = await axiosInstance.get(url);
    return data;
  },
  getWorkloadReport: async (params?: URLSearchParams) => {
    const url = params
      ? `${API_ROUTES.TASKS.WORKLOAD_REPORT}?${params.toString()}`
      : API_ROUTES.TASKS.WORKLOAD_REPORT;
    const { data } = await axiosInstance.get(url);
    return data;
  },
  getVelocityReport: async (params?: URLSearchParams) => {
    const url = params
      ? `${API_ROUTES.TASKS.VELOCITY_REPORT}?${params.toString()}`
      : API_ROUTES.TASKS.VELOCITY_REPORT;
    const { data } = await axiosInstance.get(url);
    return data;
  },
  uploadAttachment: async (
    id: string,
    payload: { fileData: string; fileName: string; mimeType: string; size: number }
  ) => {
    const { data } = await axiosInstance.post(API_ROUTES.TASKS.ADD_ATTACHMENT(id), payload);
    return data;
  },
  deleteAttachment: async (id: string, attachmentId: string) => {
    const { data } = await axiosInstance.delete(
      API_ROUTES.TASKS.DELETE_ATTACHMENT(id, attachmentId)
    );
    return data;
  },
  linkTask: async (id: string, linkType: string, targetTaskId: string) => {
    const { data } = await axiosInstance.post(API_ROUTES.TASKS.LINK(id), { linkType, targetTaskId });
    return data;
  },
  unlinkTask: async (id: string, linkId: string) => {
    const { data } = await axiosInstance.delete(API_ROUTES.TASKS.UNLINK(id, linkId));
    return data;
  },
};
