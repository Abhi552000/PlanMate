import crypto from "crypto";

const TICKET_KEY_REGEX = /\b([A-Z][A-Z0-9]{1,9}-[A-Z0-9]+)\b/g;

export const generateWebhookSecret = () => crypto.randomBytes(24).toString("hex");

/**
 * Verifies GitHub's x-hub-signature-256 HMAC header using timing-safe comparison.
 */
export const verifyGitHubSignature = (rawBody, signatureHeader, secret) => {
  if (!rawBody || !signatureHeader || !secret) return false;
  if (!signatureHeader.startsWith("sha256=")) return false;

  const expected =
    "sha256=" +
    crypto.createHmac("sha256", secret).update(rawBody).digest("hex");

  const sigBuf = Buffer.from(signatureHeader, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(sigBuf, expectedBuf);
};

/**
 * Extracts unique uppercase ticket keys (e.g. TS-82, PM-AEA8) from text inputs.
 */
export const extractTicketKeys = (...texts) => {
  const keys = new Set();
  for (const text of texts) {
    if (!text) continue;
    const upper = String(text).toUpperCase();
    const matches = upper.match(TICKET_KEY_REGEX);
    if (matches) {
      for (const key of matches) keys.add(key);
    }
  }
  return Array.from(keys);
};

/**
 * Normalizes repository list input (array or comma/newline string) to lowercase owner/repo entries.
 */
export const normalizeRepos = (reposInput) => {
  const rawList = Array.isArray(reposInput)
    ? reposInput
    : String(reposInput || "").split(/[\n,]+/);

  const seen = new Set();
  const result = [];
  for (const item of rawList) {
    const cleaned = String(item || "")
      .trim()
      .replace(/^https?:\/\/github\.com\//i, "")
      .replace(/\.git$/i, "")
      .replace(/^\/+|\/+$/g, "");
    if (!cleaned || !cleaned.includes("/")) continue;
    const lower = cleaned.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      result.push(cleaned);
    }
  }
  return result;
};

/**
 * Finds the first matching workflow status name from a list of candidate names (case-insensitive).
 */
export const findMatchingStatus = (statuses = [], candidates = []) => {
  if (!Array.isArray(statuses) || statuses.length === 0) return null;
  for (const candidate of candidates) {
    const match = statuses.find(
      (s) => String(s || "").trim().toLowerCase() === candidate.toLowerCase()
    );
    if (match) return match;
  }
  return null;
};

export const buildGitHubBranchUrl = (repoUrl, branchName) => {
  if (!repoUrl || !branchName) return "";
  return `${repoUrl.replace(/\/+$/, "")}/tree/${encodeURIComponent(branchName)}`;
};
