import axiosInstance from "../config";
import { API_ROUTES } from "../constants/routes";

export const githubService = {
  getSettings: async () => {
    const { data } = await axiosInstance.get(API_ROUTES.INTEGRATIONS.GITHUB_SETTINGS);
    return data;
  },
  updateSettings: async (payload: {
    enabled?: boolean;
    githubAccount?: string;
    repos?: string[] | string;
    autoTransition?: boolean;
    regenerateSecret?: boolean;
  }) => {
    const { data } = await axiosInstance.put(
      API_ROUTES.INTEGRATIONS.GITHUB_SETTINGS,
      payload
    );
    return data;
  },
};
