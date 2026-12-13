import Organization from "../models/organizationModel.js";
import Task from "../models/taskModel.js";
import AuditLog from "../models/auditLogModel.js";
import { HttpStatus } from "../constants/httpStatus.js";
import { MESSAGES } from "../constants/messages.js";
import {
  buildGitHubBranchUrl,
  extractTicketKeys,
  findMatchingStatus,
  generateWebhookSecret,
  normalizeRepos,
  verifyGitHubSignature,
} from "../utils/githubHelper.js";

const MAX_BRANCHES_PER_TASK = 25;
const MAX_COMMITS_PER_TASK = 50;
const MAX_PRS_PER_TASK = 25;

const ensureTaskDev = (task) => {
  if (!task.development) {
    task.development = { branches: [], commits: [], pullRequests: [] };
  }
  if (!Array.isArray(task.development.branches)) task.development.branches = [];
  if (!Array.isArray(task.development.commits)) task.development.commits = [];
  if (!Array.isArray(task.development.pullRequests)) task.development.pullRequests = [];
};

const appendHistory = (task, field, oldValue, newValue) => {
  task.history.push({
    field,
    oldValue: String(oldValue || ""),
    newValue: String(newValue || ""),
    updatedAt: new Date(),
  });
};

const applyAutoTransition = (task, org, targetCandidates) => {
  if (!org.githubIntegration?.autoTransition) return;
  const nextStatus = findMatchingStatus(org.statuses || [], targetCandidates);
  if (!nextStatus || task.status === nextStatus) return;

  const prevStatus = task.status;
  task.status = nextStatus;
  task.completed = nextStatus.toLowerCase() === "done";
  appendHistory(task, "status", prevStatus, nextStatus);
};

// GET /api/integrations/github/settings (Org Admin only)
export const getGitHubSettings = async (req, res) => {
  try {
    if (req.user.role !== "org_admin" && req.user.role !== "system_admin") {
      return res
        .status(HttpStatus.FORBIDDEN)
        .json({ success: false, message: MESSAGES.GITHUB.ADMIN_ONLY });
    }

    const org = await Organization.findById(req.user.organization);
    if (!org) {
      return res
        .status(HttpStatus.NOT_FOUND)
        .json({ success: false, message: MESSAGES.GITHUB.ORG_NOT_FOUND });
    }

    if (!org.githubIntegration) {
      org.githubIntegration = {};
    }
    if (!org.githubIntegration.webhookSecret) {
      org.githubIntegration.webhookSecret = generateWebhookSecret();
      await org.save();
    }

    const gh = org.githubIntegration;
    return res.json({
      success: true,
      settings: {
        enabled: Boolean(gh.enabled),
        githubAccount: gh.githubAccount || "",
        repos: Array.isArray(gh.repos) ? gh.repos : [],
        autoTransition: gh.autoTransition !== false,
        webhookSecret: gh.webhookSecret,
        webhookPath: `/api/integrations/github/webhook/${org._id}`,
        lastWebhookAt: gh.lastWebhookAt || null,
        lastEvent: gh.lastEvent || "",
      },
    });
  } catch (error) {
    return res
      .status(HttpStatus.INTERNAL_SERVER_ERROR)
      .json({ success: false, message: error.message || MESSAGES.COMMON.SERVER_ERROR });
  }
};

// PUT /api/integrations/github/settings (Org Admin only)
export const updateGitHubSettings = async (req, res) => {
  try {
    if (req.user.role !== "org_admin" && req.user.role !== "system_admin") {
      return res
        .status(HttpStatus.FORBIDDEN)
        .json({ success: false, message: MESSAGES.GITHUB.ADMIN_ONLY });
    }

    const org = await Organization.findById(req.user.organization);
    if (!org) {
      return res
        .status(HttpStatus.NOT_FOUND)
        .json({ success: false, message: MESSAGES.GITHUB.ORG_NOT_FOUND });
    }

    if (!org.githubIntegration) {
      org.githubIntegration = {};
    }

    const { enabled, githubAccount, repos, autoTransition, regenerateSecret } = req.body;
    if (enabled !== undefined) org.githubIntegration.enabled = Boolean(enabled);
    if (githubAccount !== undefined) {
      org.githubIntegration.githubAccount = String(githubAccount || "").trim();
    }
    if (repos !== undefined) org.githubIntegration.repos = normalizeRepos(repos);
    if (autoTransition !== undefined) {
      org.githubIntegration.autoTransition = Boolean(autoTransition);
    }
    if (regenerateSecret || !org.githubIntegration.webhookSecret) {
      org.githubIntegration.webhookSecret = generateWebhookSecret();
    }

    await org.save();

    if (req.user.organization) {
      AuditLog.create({
        organization: req.user.organization,
        actor: req.user.id,
        action: "ticket_updated",
        targetType: "organization",
        targetName: org.name,
        details: regenerateSecret
          ? MESSAGES.GITHUB.SECRET_REGENERATED
          : MESSAGES.GITHUB.SETTINGS_UPDATED,
      }).catch(() => {});
    }

    const gh = org.githubIntegration;
    return res.json({
      success: true,
      message: regenerateSecret
        ? MESSAGES.GITHUB.SECRET_REGENERATED
        : MESSAGES.GITHUB.SETTINGS_UPDATED,
      settings: {
        enabled: Boolean(gh.enabled),
        githubAccount: gh.githubAccount || "",
        repos: Array.isArray(gh.repos) ? gh.repos : [],
        autoTransition: gh.autoTransition !== false,
        webhookSecret: gh.webhookSecret,
        webhookPath: `/api/integrations/github/webhook/${org._id}`,
        lastWebhookAt: gh.lastWebhookAt || null,
        lastEvent: gh.lastEvent || "",
      },
    });
  } catch (error) {
    return res
      .status(HttpStatus.BAD_REQUEST)
      .json({ success: false, message: error.message || MESSAGES.COMMON.SERVER_ERROR });
  }
};

// POST /api/integrations/github/webhook/:orgId (Public, HMAC-SHA256 verified)
export const handleGitHubWebhook = async (req, res) => {
  try {
    const { orgId } = req.params;
    const event = String(req.headers["x-github-event"] || "").toLowerCase();
    const signature = String(req.headers["x-hub-signature-256"] || "");

    const org = await Organization.findById(orgId);
    if (!org) {
      return res
        .status(HttpStatus.NOT_FOUND)
        .json({ success: false, message: MESSAGES.GITHUB.ORG_NOT_FOUND });
    }

    const gh = org.githubIntegration;
    if (!gh?.webhookSecret || !verifyGitHubSignature(req.rawBody, signature, gh.webhookSecret)) {
      return res
        .status(HttpStatus.UNAUTHORIZED)
        .json({ success: false, message: MESSAGES.GITHUB.INVALID_SIGNATURE });
    }

    if (event === "ping") {
      org.githubIntegration.lastWebhookAt = new Date();
      org.githubIntegration.lastEvent = "ping";
      await org.save();
      return res.json({ success: true, message: MESSAGES.GITHUB.PING_OK });
    }

    if (!gh.enabled) {
      return res.json({ success: true, message: MESSAGES.GITHUB.INTEGRATION_DISABLED });
    }

    const payload = req.body || {};
    const repoFullName = String(payload.repository?.full_name || "");
    const repoUrl = String(payload.repository?.html_url || "");

    // If org restricted repos list, enforce allowlist
    if (Array.isArray(gh.repos) && gh.repos.length > 0 && repoFullName) {
      const allowed = gh.repos.some(
        (r) => r.toLowerCase() === repoFullName.toLowerCase()
      );
      if (!allowed) {
        return res.json({ success: true, message: MESSAGES.GITHUB.REPO_NOT_ALLOWED });
      }
    }

    let updatedCount = 0;

    // 1. Branch creation event
    if (event === "create" && payload.ref_type === "branch") {
      const branchName = String(payload.ref || "");
      const keys = extractTicketKeys(branchName);
      if (keys.length > 0) {
        const tasks = await Task.find({ organization: org._id, key: { $in: keys } });
        const branchUrl = buildGitHubBranchUrl(repoUrl, branchName);
        for (const task of tasks) {
          ensureTaskDev(task);
          const exists = task.development.branches.some(
            (b) => b.name === branchName && b.repo === repoFullName
          );
          if (!exists) {
            task.development.branches.unshift({
              name: branchName,
              repo: repoFullName,
              url: branchUrl,
              createdAt: new Date(),
            });
            task.development.branches = task.development.branches.slice(0, MAX_BRANCHES_PER_TASK);
            appendHistory(task, "github_branch", "", `Created branch ${branchName}`);
            applyAutoTransition(task, org, ["In Progress", "Doing"]);
            await task.save();
            updatedCount++;
          }
        }
      }
    }

    // 2. Push event (batched lookup + single save per modified task)
    if (event === "push" && Array.isArray(payload.commits)) {
      const branchName = String(payload.ref || "").replace(/^refs\/heads\//, "");
      const branchUrl = buildGitHubBranchUrl(repoUrl, branchName);

      const commitEntries = payload.commits.map((commit) => {
        const message = String(commit.message || "").split("\n")[0];
        return {
          sha: String(commit.id || ""),
          message,
          author: String(commit.author?.name || commit.author?.username || "Unknown"),
          url: String(commit.url || ""),
          timestamp: commit.timestamp ? new Date(commit.timestamp) : new Date(),
          keys: extractTicketKeys(message, branchName),
        };
      }).filter((entry) => entry.keys.length > 0);

      const allKeys = Array.from(new Set(commitEntries.flatMap((c) => c.keys)));
      if (allKeys.length > 0) {
        const tasks = await Task.find({ organization: org._id, key: { $in: allKeys } });
        const modifiedTasks = [];

        for (const task of tasks) {
          let modified = false;
          ensureTaskDev(task);

          for (const commit of commitEntries) {
            if (!commit.keys.includes(task.key)) continue;

            if (
              branchName &&
              !task.development.branches.some(
                (b) => b.name === branchName && b.repo === repoFullName
              )
            ) {
              task.development.branches.unshift({
                name: branchName,
                repo: repoFullName,
                url: branchUrl,
                createdAt: new Date(),
              });
              task.development.branches = task.development.branches.slice(0, MAX_BRANCHES_PER_TASK);
              modified = true;
            }

            if (commit.sha && !task.development.commits.some((c) => c.sha === commit.sha)) {
              task.development.commits.unshift({
                sha: commit.sha,
                message: commit.message,
                author: commit.author,
                repo: repoFullName,
                url: commit.url,
                timestamp: commit.timestamp,
              });
              task.development.commits = task.development.commits.slice(0, MAX_COMMITS_PER_TASK);
              appendHistory(task, "github_commit", "", `${commit.sha.slice(0, 7)} — ${commit.message}`);
              modified = true;
            }
          }

          if (modified) {
            modifiedTasks.push(task.save());
          }
        }

        if (modifiedTasks.length > 0) {
          await Promise.all(modifiedTasks);
          updatedCount += modifiedTasks.length;
        }
      }
    }

    // 3. Pull request event
    if (event === "pull_request" && payload.pull_request) {
      const pr = payload.pull_request;
      const action = String(payload.action || "");
      const branchName = String(pr.head?.ref || "");
      const keys = extractTicketKeys(pr.title, pr.body, branchName);

      if (keys.length > 0) {
        const tasks = await Task.find({ organization: org._id, key: { $in: keys } });
        const prNumber = Number(pr.number);
        const prTitle = String(pr.title || "");
        const prMerged = Boolean(pr.merged);
        const prState = prMerged ? "merged" : String(pr.state || "open");
        const prAuthor = String(pr.user?.login || "Unknown");
        const prUrl = String(pr.html_url || "");

        for (const task of tasks) {
          ensureTaskDev(task);
          const existingIdx = task.development.pullRequests.findIndex(
            (item) => item.number === prNumber && item.repo === repoFullName
          );
          const prData = {
            number: prNumber,
            title: prTitle,
            state: prState,
            merged: prMerged,
            author: prAuthor,
            branch: branchName,
            repo: repoFullName,
            url: prUrl,
            updatedAt: new Date(),
          };
          if (existingIdx >= 0) {
            task.development.pullRequests[existingIdx] = prData;
          } else {
            task.development.pullRequests.unshift(prData);
            task.development.pullRequests = task.development.pullRequests.slice(0, MAX_PRS_PER_TASK);
          }

          if (action === "opened" || action === "reopened") {
            appendHistory(task, "github_pr", "", `PR #${prNumber} ${action}: ${prTitle}`);
            applyAutoTransition(task, org, ["In Progress", "In Review", "Review"]);
          } else if (action === "closed" && prMerged) {
            appendHistory(task, "github_pr", "open", `PR #${prNumber} merged: ${prTitle}`);
            applyAutoTransition(task, org, ["Done", "Completed"]);
          } else if (action === "closed") {
            appendHistory(task, "github_pr", "open", `PR #${prNumber} closed: ${prTitle}`);
          }

          await task.save();
          updatedCount++;
        }
      }
    }

    org.githubIntegration.lastWebhookAt = new Date();
    org.githubIntegration.lastEvent = event || "unknown";
    await org.save();

    return res.json({
      success: true,
      message: MESSAGES.GITHUB.WEBHOOK_PROCESSED,
      event,
      updatedTasks: updatedCount,
    });
  } catch (error) {
    return res
      .status(HttpStatus.INTERNAL_SERVER_ERROR)
      .json({ success: false, message: error.message || MESSAGES.COMMON.SERVER_ERROR });
  }
};
