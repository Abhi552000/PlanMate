import React, { useEffect, useState } from "react";
import { Copy, Eye, EyeOff, GitBranch, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import { githubService } from "../../services/githubService";
import { IGitHubSettings } from "../../types/organization";
import { GITHUB_SETTINGS_TEXTS } from "../../constants/uiTexts";
import { Button } from "../../components/ui";
import { API_BASE_URL } from "../../config";

export const GitHubIntegrationCard: React.FC = () => {
  const [settings, setSettings] = useState<IGitHubSettings | null>(null);
  const [reposText, setReposText] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await githubService.getSettings();
      if (res?.success && res.settings) {
        setSettings(res.settings);
        setReposText((res.settings.repos || []).join(", "));
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || GITHUB_SETTINGS_TEXTS.ERR_LOAD);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await githubService.updateSettings({
        enabled: settings.enabled,
        githubAccount: settings.githubAccount,
        autoTransition: settings.autoTransition,
        repos: reposText,
      });
      if (res?.success && res.settings) {
        setSettings(res.settings);
        setReposText((res.settings.repos || []).join(", "));
        toast.success(GITHUB_SETTINGS_TEXTS.SUCCESS_SAVE);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || GITHUB_SETTINGS_TEXTS.ERR_SAVE);
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerateSecret = async () => {
    setRegenerating(true);
    try {
      const res = await githubService.updateSettings({ regenerateSecret: true });
      if (res?.success && res.settings) {
        setSettings(res.settings);
        setShowSecret(true);
        toast.success(res.message || GITHUB_SETTINGS_TEXTS.SUCCESS_SAVE);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || GITHUB_SETTINGS_TEXTS.ERR_SAVE);
    } finally {
      setRegenerating(false);
    }
  };

  const copyToClipboard = async (value: string, message: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(message);
    } catch {
      // ignore clipboard errors
    }
  };

  if (loading || !settings) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden animate-pulse select-none">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-72 max-w-full rounded bg-slate-100 dark:bg-slate-800/60" />
          </div>
          <div className="h-5 w-32 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
        </div>
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-1.5">
                <div className="h-3 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-9 w-full rounded-lg bg-slate-100 dark:bg-slate-800/60" />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="h-3 w-64 rounded bg-slate-100 dark:bg-slate-800/60" />
            <div className="h-8 w-36 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    );
  }

  const webhookUrl = `${API_BASE_URL}${settings.webhookPath}`;

  return (
    <form
      onSubmit={handleSave}
      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      <div className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-slate-400" />
            {GITHUB_SETTINGS_TEXTS.TITLE}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {GITHUB_SETTINGS_TEXTS.SUBTITLE}
          </p>
        </div>

        <label className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none shrink-0">
          <button
            type="button"
            role="switch"
            aria-checked={settings.enabled}
            onClick={() =>
              setSettings((prev) => (prev ? { ...prev, enabled: !prev.enabled } : prev))
            }
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500/30 ${
              settings.enabled
                ? "bg-sky-500 border-sky-500"
                : "bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600"
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                settings.enabled ? "translate-x-4" : "translate-x-0.5"
              }`}
            />
          </button>
          <span>{GITHUB_SETTINGS_TEXTS.LABEL_ENABLE}</span>
        </label>
      </div>

      <div className="p-6 space-y-5">

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* GitHub Org / Account */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            {GITHUB_SETTINGS_TEXTS.LABEL_GITHUB_ACCOUNT}
          </label>
          <input
            type="text"
            value={settings.githubAccount || ""}
            onChange={(e) =>
              setSettings((prev) =>
                prev ? { ...prev, githubAccount: e.target.value } : prev
              )
            }
            placeholder={GITHUB_SETTINGS_TEXTS.PLACEHOLDER_GITHUB_ACCOUNT}
            className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
          />
        </div>

        {/* Allowed Repositories */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            {GITHUB_SETTINGS_TEXTS.LABEL_REPOS}
          </label>
          <input
            type="text"
            value={reposText}
            onChange={(e) => setReposText(e.target.value)}
            placeholder={GITHUB_SETTINGS_TEXTS.PLACEHOLDER_REPOS}
            className="w-full px-3 py-2 text-xs border border-gray-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
          />
          <p className="text-[11px] text-slate-400">
            {GITHUB_SETTINGS_TEXTS.HELPER_REPOS}
          </p>
        </div>
      </div>

      {/* Webhook URL & Secret (Unique per Organization) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            {GITHUB_SETTINGS_TEXTS.LABEL_WEBHOOK_URL}
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              readOnly
              value={webhookUrl}
              className="flex-1 px-3 py-2 text-xs font-mono border border-gray-200 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(webhookUrl, GITHUB_SETTINGS_TEXTS.COPIED_URL)}
            >
              <Copy className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            {GITHUB_SETTINGS_TEXTS.LABEL_WEBHOOK_SECRET}
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type={showSecret ? "text" : "password"}
              readOnly
              value={settings.webhookSecret}
              className="flex-1 px-3 py-2 text-xs font-mono border border-gray-200 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowSecret((prev) => !prev)}
            >
              {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                copyToClipboard(settings.webhookSecret, GITHUB_SETTINGS_TEXTS.COPIED_SECRET)
              }
            >
              <Copy className="w-3.5 h-3.5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              loading={regenerating}
              title={GITHUB_SETTINGS_TEXTS.BTN_REGENERATE}
              onClick={handleRegenerateSecret}
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Auto-transition toggle */}
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          role="switch"
          aria-checked={settings.autoTransition}
          onClick={() =>
            setSettings((prev) =>
              prev ? { ...prev, autoTransition: !prev.autoTransition } : prev
            )
          }
          className={`relative inline-flex h-5 w-9 shrink-0 mt-0.5 items-center rounded-full border transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500/30 ${
            settings.autoTransition
              ? "bg-sky-500 border-sky-500"
              : "bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600"
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
              settings.autoTransition ? "translate-x-4" : "translate-x-0.5"
            }`}
          />
        </button>
        <div
          onClick={() =>
            setSettings((prev) =>
              prev ? { ...prev, autoTransition: !prev.autoTransition } : prev
            )
          }
          className="cursor-pointer select-none"
        >
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            {GITHUB_SETTINGS_TEXTS.LABEL_AUTO_TRANSITION}
          </span>
          <span className="block text-[11px] text-slate-400">
            {GITHUB_SETTINGS_TEXTS.DESC_AUTO_TRANSITION}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
        <div className="text-[11px] text-slate-400 space-y-0.5">
          <p>{GITHUB_SETTINGS_TEXTS.LABEL_EVENTS}</p>
          <p>
            {settings.lastWebhookAt
              ? `${GITHUB_SETTINGS_TEXTS.LAST_EVENT_PREFIX} ${settings.lastEvent} (${new Date(
                  settings.lastWebhookAt
                ).toLocaleString()})`
              : GITHUB_SETTINGS_TEXTS.NO_EVENTS_YET}
          </p>
        </div>

        <Button type="submit" size="sm" loading={saving}>
          {saving ? GITHUB_SETTINGS_TEXTS.BTN_SAVING : GITHUB_SETTINGS_TEXTS.BTN_SAVE}
        </Button>
      </div>
      </div>
    </form>
  );
};
