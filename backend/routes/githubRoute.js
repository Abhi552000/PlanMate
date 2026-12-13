import express from "express";
import authMiddleware from "../middleware/auth.js";
import {
  getGitHubSettings,
  handleGitHubWebhook,
  updateGitHubSettings,
} from "../controllers/githubController.js";

const githubRouter = express.Router();

githubRouter.get("/settings", authMiddleware, getGitHubSettings);
githubRouter.put("/settings", authMiddleware, updateGitHubSettings);
githubRouter.post("/webhook/:orgId", handleGitHubWebhook);

export default githubRouter;
