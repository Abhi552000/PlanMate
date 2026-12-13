/**
 * Builds a Jira-style git branch suggestion from issue type, key, and title.
 */
export const suggestBranchName = (
  issueType = "Task",
  issueKey = "",
  title = ""
): string => {
  const normalizedType = String(issueType || "Task").toLowerCase();
  const prefix = normalizedType === "bug" ? "fix" : "feat";

  const cleanKey = String(issueKey || "").trim();
  const slug = String(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 42)
    .replace(/-+$/g, "");

  const parts = [cleanKey, slug].filter(Boolean);
  if (parts.length === 0) return `${prefix}/task`;
  return `${prefix}/${parts.join("-")}`;
};

export const buildCheckoutCommand = (branchName: string): string =>
  `git checkout -b ${branchName}`;
