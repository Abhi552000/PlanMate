import React, { useMemo, useState } from "react";
import {
  GitBranch,
  GitCommitHorizontal,
  GitPullRequest,
  Copy,
  Terminal,
  ExternalLink,
} from "lucide-react";
import { toast } from "react-toastify";
import { DevelopmentPanelProps } from "../../../types";
import { GITHUB_DEV_TEXTS } from "../../../constants/uiTexts";
import { buildCheckoutCommand, suggestBranchName } from "../../../utils/gitBranch";

export const DevelopmentPanel: React.FC<DevelopmentPanelProps> = ({
  issueKey = "",
  issueType = "Task",
  title = "",
  development,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<"branches" | "commits" | "prs">("branches");

  const suggestedBranch = useMemo(
    () => suggestBranchName(issueType, issueKey, title),
    [issueType, issueKey, title]
  );

  const branches = development?.branches || [];
  const commits = development?.commits || [];
  const pullRequests = development?.pullRequests || [];
  const hasActivity = branches.length > 0 || commits.length > 0 || pullRequests.length > 0;

  const copyText = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(message);
    } catch {
      // ignore clipboard errors
    }
  };

  const getPrStatusLabel = (pr: { state?: string; merged?: boolean }) => {
    if (pr.merged || pr.state === "merged") return GITHUB_DEV_TEXTS.PR_MERGED;
    if (pr.state === "closed") return GITHUB_DEV_TEXTS.PR_CLOSED;
    return GITHUB_DEV_TEXTS.PR_OPEN;
  };

  return (
    <div className="bg-white dark:bg-gray-900 p-5 sm:p-6 rounded-xl border border-gray-200/80 dark:border-gray-800 shadow-xs space-y-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800 pb-2">
        {GITHUB_DEV_TEXTS.TITLE}
      </h3>

      {/* Suggested Branch Name */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
          {GITHUB_DEV_TEXTS.BRANCH_SUGGESTION_LABEL}
        </span>
        <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700 rounded-lg px-2.5 py-2">
          <GitBranch className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <code className="text-[11px] font-mono text-gray-800 dark:text-gray-200 truncate flex-1">
            {suggestedBranch}
          </code>
          <button
            type="button"
            title={GITHUB_DEV_TEXTS.BTN_COPY_BRANCH}
            onClick={() => copyText(suggestedBranch, GITHUB_DEV_TEXTS.COPIED_BRANCH)}
            className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded hover:bg-gray-200/60 dark:hover:bg-gray-700 transition-colors cursor-pointer shrink-0"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title={GITHUB_DEV_TEXTS.BTN_COPY_COMMAND}
            onClick={() =>
              copyText(buildCheckoutCommand(suggestedBranch), GITHUB_DEV_TEXTS.COPIED_COMMAND)
            }
            className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded hover:bg-gray-200/60 dark:hover:bg-gray-700 transition-colors cursor-pointer shrink-0"
          >
            <Terminal className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Summary Counts */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveTab("branches");
            setExpanded(true);
          }}
          className="flex flex-col items-start p-2 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1 text-[10px] text-gray-500 dark:text-gray-400">
            <GitBranch className="w-3 h-3" /> {GITHUB_DEV_TEXTS.TAB_BRANCHES}
          </span>
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-0.5">
            {branches.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("commits");
            setExpanded(true);
          }}
          className="flex flex-col items-start p-2 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1 text-[10px] text-gray-500 dark:text-gray-400">
            <GitCommitHorizontal className="w-3 h-3" /> {GITHUB_DEV_TEXTS.TAB_COMMITS}
          </span>
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-0.5">
            {commits.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("prs");
            setExpanded(true);
          }}
          className="flex flex-col items-start p-2 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1 text-[10px] text-gray-500 dark:text-gray-400">
            <GitPullRequest className="w-3 h-3" /> PRs
          </span>
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-0.5">
            {pullRequests.length}
          </span>
        </button>
      </div>

      {hasActivity ? (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
          >
            {expanded ? GITHUB_DEV_TEXTS.BTN_HIDE_DETAILS : GITHUB_DEV_TEXTS.BTN_VIEW_DETAILS}
          </button>

          {expanded && (
            <div className="space-y-2 pt-1">
              <div className="flex gap-3 border-b border-gray-100 dark:border-gray-800 text-[11px] font-medium">
                {(["branches", "commits", "prs"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`pb-1.5 border-b-2 transition-colors cursor-pointer ${
                      activeTab === tab
                        ? "border-sky-500 text-sky-600 dark:text-sky-400"
                        : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                    }`}
                  >
                    {tab === "branches"
                      ? GITHUB_DEV_TEXTS.TAB_BRANCHES
                      : tab === "commits"
                      ? GITHUB_DEV_TEXTS.TAB_COMMITS
                      : GITHUB_DEV_TEXTS.TAB_PRS}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {activeTab === "branches" &&
                  branches.map((branch, idx) => (
                    <div
                      key={branch._id || `${branch.name}-${idx}`}
                      className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-md bg-gray-50 dark:bg-gray-800/50 text-xs"
                    >
                      <span className="font-mono text-[11px] text-gray-700 dark:text-gray-300 truncate">
                        {branch.name}
                      </span>
                      {branch.url && (
                        <a
                          href={branch.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-gray-400 hover:text-sky-600 shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  ))}

                {activeTab === "commits" &&
                  commits.map((commit, idx) => (
                    <div
                      key={commit._id || `${commit.sha}-${idx}`}
                      className="px-2 py-1.5 rounded-md bg-gray-50 dark:bg-gray-800/50 text-xs space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-gray-800 dark:text-gray-200 truncate">
                          {commit.message}
                        </span>
                        {commit.url && (
                          <a
                            href={commit.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-gray-400 hover:text-sky-600 shrink-0"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-400">
                        {commit.sha.slice(0, 7)} · {commit.author}
                      </p>
                    </div>
                  ))}

                {activeTab === "prs" &&
                  pullRequests.map((pr, idx) => (
                    <div
                      key={pr._id || `${pr.number}-${idx}`}
                      className="px-2 py-1.5 rounded-md bg-gray-50 dark:bg-gray-800/50 text-xs space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-gray-800 dark:text-gray-200 truncate">
                          #{pr.number} {pr.title}
                        </span>
                        {pr.url && (
                          <a
                            href={pr.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-gray-400 hover:text-sky-600 shrink-0"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">
                        {getPrStatusLabel(pr)} · {pr.author}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed">
          {GITHUB_DEV_TEXTS.EMPTY_ACTIVITY}
        </p>
      )}
    </div>
  );
};
