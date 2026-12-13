import React, { useEffect, useState } from "react";
import { Copy, Eye, EyeOff, GitBranch, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import { githubService } from "../../services/githubService";
import { IGitHubSettings } from "../../types/organization";
import { GITHUB_SETTINGS_TEXTS } from "../../constants/uiTexts";
import { Button } from "../../components/ui";

const getApiOrigin = () =>
  (((import.meta as any).env?.VITE_ENDPOINT_HTTPS as string) || "http://localhost:4000").replace(
    /\/+$/,
    ""
  );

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
      <div className="bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 rounded-xl p-6 shadow-xs animate-pulse">
        <div className="h-5 w-44 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-3.5 w-80 rounded bg-slate-100 dark:bg-slate-800/60 mt-2" />
      </div>
    );
  }

  const webhookUrl = `${getApiOrigin()}${settings.webhookPath}`;

  return (
    <form
      onSubmit={handleSave}
      className="bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 rounded-xl p-6 shadow-xs space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-gray-500" />
            {GITHUB_SETTINGS_TEXTS.TITLE}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {GITHUB_SETTINGS_TEXTS.SUBTITLE}
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) =>
              setSettings((prev) => (prev ? { ...prev, enabled: e.target.checked } : prev))
            }
            className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
          />
          {GITHUB_SETTINGS_TEXTS.LABEL_ENABLE}
        </label>
      </div>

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
      <label className="flex items-start gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={settings.autoTransition}
          onChange={(e) =>
            setSettings((prev) =>
              prev ? { ...prev, autoTransition: e.target.checked } : prev
            )
          }
          className="w-4 h-4 mt-0.5 accent-sky-500 rounded cursor-pointer"
        />
        <div>
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            {GITHUB_SETTINGS_TEXTS.LABEL_AUTO_TRANSITION}
          </span>
          <span className="block text-[11px] text-slate-400">
            {GITHUB_SETTINGS_TEXTS.DESC_AUTO_TRANSITION}
          </span>
        </div>
      </label>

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
    </form>
  );
};
