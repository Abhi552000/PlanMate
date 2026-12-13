import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { authService } from "../services/authService";
import { ProfileProps } from "../types";
import { PROFILE_TEXTS } from "../constants/uiTexts";
import { Button, Input } from "../components/ui";

const Profile: React.FC<ProfileProps> = ({ setCurrentUser, onLogout }) => {
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profile, setProfile] = useState<{
    name: string;
    email: string;
    role: string;
    customRoleName: string;
    organizationName: string;
    status: string;
    createdAt: string;
  }>({
    name: "",
    email: "",
    role: "",
    customRoleName: "",
    organizationName: "",
    status: "active",
    createdAt: "",
  });
  const [password, setPassword] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    authService
      .getMe()
      .then((data) => {
        if (data.success && data.user) {
          const u = data.user;
          setProfile({
            name: u.name || "",
            email: u.email || "",
            role: u.role || "",
            customRoleName:
              typeof u.customRole === "object" && u.customRole?.name ? u.customRole.name : "",
            organizationName:
              typeof u.organization === "object" && u.organization?.name
                ? u.organization.name
                : u.organizationName || "",
            status: u.status || "active",
            createdAt: u.createdAt || "",
          });
        } else {
          toast.error(data.message || PROFILE_TEXTS.ERR_LOAD);
        }
      })
      .catch(() => toast.error(PROFILE_TEXTS.ERR_LOAD_CATCH))
      .finally(() => setLoading(false));
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = profile.name?.trim();
    if (!trimmedName) {
      return toast.error(PROFILE_TEXTS.ERR_NAME_EMPTY);
    }
    if (trimmedName.length < 2) {
      return toast.error(PROFILE_TEXTS.ERR_NAME_SHORT);
    }

    setSavingProfile(true);
    try {
      const data = await authService.updateProfile({
        name: trimmedName,
        email: profile.email,
      });

      if (data.success) {
        setCurrentUser((prev: any) => ({
          ...prev,
          name: trimmedName,
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(
            trimmedName
          )}&background=random`,
        }));
        toast.success(PROFILE_TEXTS.SUCCESS_PROFILE);
      } else {
        toast.error(data.message || PROFILE_TEXTS.ERR_PROFILE_UPDATE);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || PROFILE_TEXTS.ERR_PROFILE_UPDATE);
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.current) {
      return toast.error(PROFILE_TEXTS.ERR_CURRENT_PWD);
    }
    if (!password.new) {
      return toast.error(PROFILE_TEXTS.ERR_NEW_PWD);
    }
    if (password.new.length < 8) {
      return toast.error(PROFILE_TEXTS.ERR_NEW_PWD_SHORT);
    }
    if (password.new === password.current) {
      return toast.error(PROFILE_TEXTS.ERR_PWD_SAME);
    }
    if (password.new !== password.confirm) {
      return toast.error(PROFILE_TEXTS.ERR_PWD_MISMATCH);
    }

    setChangingPassword(true);
    try {
      const data = await authService.changePassword({
        currentPassword: password.current,
        newPassword: password.new,
      });

      if (data.success) {
        toast.success(PROFILE_TEXTS.SUCCESS_PWD);
        setPassword({ current: "", new: "", confirm: "" });
      } else {
        toast.error(data.message || PROFILE_TEXTS.ERR_PWD_UPDATE);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || PROFILE_TEXTS.ERR_PWD_UPDATE);
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full space-y-6 font-sans animate-pulse select-none">
        <div className="border-b border-gray-200 dark:border-gray-800 pb-4 space-y-2">
          <div className="h-7 w-44 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-3.5 w-64 rounded bg-slate-100 dark:bg-slate-800/60" />
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="space-y-1.5">
              <div className="h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-56 rounded bg-slate-100 dark:bg-slate-800/60" />
            </div>
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-9 w-full rounded-lg bg-slate-100 dark:bg-slate-800/60" />
                <div className="h-9 w-full rounded-lg bg-slate-100 dark:bg-slate-800/60" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const displayRole =
    profile.role === "system_admin"
      ? PROFILE_TEXTS.ROLE_SYSTEM_ADMIN
      : profile.role === "org_admin"
        ? PROFILE_TEXTS.ROLE_ORG_ADMIN
        : profile.customRoleName || PROFILE_TEXTS.ROLE_MEMBER;

  const displayStatus =
    profile.status === "pending"
      ? PROFILE_TEXTS.STATUS_PENDING
      : profile.status === "rejected" || profile.status === "inactive"
        ? PROFILE_TEXTS.STATUS_INACTIVE
        : PROFILE_TEXTS.STATUS_ACTIVE;

  const memberSince = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
    : PROFILE_TEXTS.FALLBACK_NA;

  const initials = (profile.name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

  return (
    <div className="w-full space-y-7 font-sans">
      {/* Page Header */}
      <div className="border-b border-gray-200 dark:border-gray-800 pb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">
          {PROFILE_TEXTS.TITLE}
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {PROFILE_TEXTS.SUBTITLE}
        </p>
      </div>

      {/* Profile Section */}
      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {PROFILE_TEXTS.SECTION_PROFILE_TITLE}
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {PROFILE_TEXTS.SECTION_PROFILE_DESC}
          </p>
        </div>

        <form
          onSubmit={saveProfile}
          className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden"
        >
          <div className="p-5 space-y-5">
            {/* Compact Identity Row */}
            <div className="flex items-center gap-3.5 pb-4 border-b border-gray-100 dark:border-gray-800">
              <div className="w-11 h-11 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 flex items-center justify-center font-bold text-sm shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                    {profile.name || PROFILE_TEXTS.FALLBACK_NA}
                  </p>
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300">
                    {displayRole}
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                  {profile.email}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-name"
                className="block text-xs font-medium text-gray-700 dark:text-gray-300"
              >
                {PROFILE_TEXTS.LABEL_NAME}
              </label>
              <Input
                id="profile-name"
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                placeholder={PROFILE_TEXTS.PLACEHOLDER_NAME}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-email"
                className="block text-xs font-medium text-gray-700 dark:text-gray-300"
              >
                {PROFILE_TEXTS.LABEL_EMAIL}
              </label>
              <Input
                id="profile-email"
                type="email"
                disabled
                value={profile.email}
                className="bg-gray-50 dark:bg-gray-800/60 text-gray-500 dark:text-gray-400 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="px-5 py-3 bg-gray-50/70 dark:bg-gray-950/40 border-t border-gray-100 dark:border-gray-800 flex justify-end">
            <Button type="submit" variant="primary" size="sm" loading={savingProfile}>
              {savingProfile ? PROFILE_TEXTS.BTN_SAVING : PROFILE_TEXTS.BTN_SAVE}
            </Button>
          </div>
        </form>
      </section>

      <div className="border-t border-gray-200 dark:border-gray-800" />

      {/* Account Overview Section */}
      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {PROFILE_TEXTS.SECTION_ACCOUNT_TITLE}
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {PROFILE_TEXTS.SECTION_ACCOUNT_DESC}
          </p>
        </div>

        <div className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg divide-y divide-gray-100 dark:divide-gray-800">
          <div className="px-5 py-3.5 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                {PROFILE_TEXTS.LABEL_WORKSPACE}
              </p>
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 mt-0.5 truncate">
                {profile.organizationName || PROFILE_TEXTS.FALLBACK_NA}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                {PROFILE_TEXTS.LABEL_ROLE}
              </p>
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 mt-0.5">
                {displayRole}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                {PROFILE_TEXTS.LABEL_STATUS}
              </p>
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 mt-0.5">
                {displayStatus}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                {PROFILE_TEXTS.LABEL_MEMBER_SINCE}
              </p>
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 mt-0.5">
                {memberSince}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="border-t border-gray-200 dark:border-gray-800" />

      {/* Security / Password Section */}
      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {PROFILE_TEXTS.SECTION_SECURITY_TITLE}
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {PROFILE_TEXTS.SECTION_SECURITY_DESC}
          </p>
        </div>

        <form
          onSubmit={changePassword}
          className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden"
        >
          <div className="p-5 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="current-password"
                className="block text-xs font-medium text-gray-700 dark:text-gray-300"
              >
                {PROFILE_TEXTS.LABEL_CURRENT_PASSWORD}
              </label>
              <Input
                id="current-password"
                type="password"
                required
                value={password.current}
                onChange={(e) => setPassword({ ...password, current: e.target.value })}
                placeholder={PROFILE_TEXTS.PLACEHOLDER_CURRENT_PASSWORD}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="new-password"
                  className="block text-xs font-medium text-gray-700 dark:text-gray-300"
                >
                  {PROFILE_TEXTS.LABEL_NEW_PASSWORD}
                </label>
                <Input
                  id="new-password"
                  type="password"
                  required
                  value={password.new}
                  onChange={(e) => setPassword({ ...password, new: e.target.value })}
                  placeholder={PROFILE_TEXTS.PLACEHOLDER_NEW_PASSWORD}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="confirm-password"
                  className="block text-xs font-medium text-gray-700 dark:text-gray-300"
                >
                  {PROFILE_TEXTS.LABEL_CONFIRM_PASSWORD}
                </label>
                <Input
                  id="confirm-password"
                  type="password"
                  required
                  value={password.confirm}
                  onChange={(e) => setPassword({ ...password, confirm: e.target.value })}
                  placeholder={PROFILE_TEXTS.PLACEHOLDER_CONFIRM_PASSWORD}
                />
              </div>
            </div>
          </div>

          <div className="px-5 py-3 bg-gray-50/70 dark:bg-gray-950/40 border-t border-gray-100 dark:border-gray-800 flex justify-end">
            <Button type="submit" variant="primary" size="sm" loading={changingPassword}>
              {changingPassword ? PROFILE_TEXTS.BTN_UPDATING : PROFILE_TEXTS.BTN_UPDATE_PASSWORD}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default Profile;
