import React, { useEffect, useState } from "react";
import { menuItems } from "../assets/dummy";
import {
  Menu,
  X,
  Users,
  Building,
  CreditCard,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  Settings,
  Sun,
  Moon,
  Lock,
  ShieldCheck,
  ClipboardList,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { SidebarProps } from "../types";
import { PlanMateLogo } from "./common/PlanMateLogo";
import { ROUTES } from "../constants/routeConstant";
import { isOrgSubscriptionExpired } from "../utils/subscriptionUtils";
import { SUBSCRIPTION_EXPIRED_TEXTS } from "../constants/uiTexts";

const Sidebar: React.FC<SidebarProps> = ({
  user,
  mobileOpen: controlledMobileOpen,
  setMobileOpen: controlledSetMobileOpen,
  isCollapsed = false,
  onToggleCollapse,
  onLogout,
}) => {
  const navigate = useNavigate();
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  const toggleDarkMode = () => {
    const html = document.documentElement;
    if (html.classList.contains("dark")) {
      html.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else {
      html.classList.add("dark");
      localStorage.setItem("theme", "dark");
    }
    setIsDark(html.classList.contains("dark"));
  };
  const [internalMobileOpen, setInternalMobileOpen] = useState(false);
  const isControlled = controlledMobileOpen !== undefined;
  const mobileOpen = isControlled ? controlledMobileOpen : internalMobileOpen;
  const setMobileOpen =
    isControlled && controlledSetMobileOpen ? controlledSetMobileOpen : setInternalMobileOpen;

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [mobileOpen]);

  const renderNavLinks = (isMobile = false) => {
    const collapsedMode = !isMobile && isCollapsed;

    if (user?.role === "system_admin") {
      return (
        <ul className="space-y-1">
          <li>
            <NavLink
              to="/system-admin"
              className={({ isActive }) =>
                [
                  "group relative flex items-center h-10 px-2.5 rounded-lg transition-colors overflow-hidden",
                  isActive
                    ? "bg-sky-50 dark:bg-slate-800/80 text-sky-700 dark:text-sky-400 font-semibold border-l-[3px] border-sky-500 pl-[7px]"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50",
                ].join(" ")
              }
              onClick={() => isMobile && setMobileOpen(false)}
            >
              <div className="w-6 h-6 shrink-0 flex items-center justify-center text-sky-500 transition-transform duration-200 group-hover:scale-110">
                <Users className="w-5 h-5" />
              </div>
              <span
                className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${collapsedMode
                  ? "max-w-0 opacity-0 -translate-x-2 pointer-events-none"
                  : "max-w-[150px] opacity-100 translate-x-0 ml-3"
                  }`}
              >
                System Admin Panel
              </span>
              {collapsedMode && (
                <div className="pointer-events-none fixed left-[68px] px-2.5 py-1 rounded-md bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-50">
                  System Admin Panel
                </div>
              )}
            </NavLink>
          </li>
        </ul>
      );
    }

    const isExpired = isOrgSubscriptionExpired(user);

    return (
      <ul className="space-y-1">
        {menuItems.map(({ text, path, icon }) => (
          <li key={text}>
            <NavLink
              to={path}
              className={({ isActive }) =>
                [
                  "group relative flex items-center h-10 px-2.5 rounded-lg transition-colors overflow-hidden",
                  isExpired ? "opacity-60 hover:opacity-80" : "",
                  isActive
                    ? "bg-sky-50 dark:bg-slate-800/80 text-sky-600 dark:text-sky-400 font-semibold border-l-[3px] border-sky-500 pl-[7px]"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50",
                ].join(" ")
              }
              onClick={() => isMobile && setMobileOpen(false)}
            >
              <div className="w-6 h-6 shrink-0 flex items-center justify-center text-sky-500 transition-transform duration-200 group-hover:scale-110">
                {icon}
              </div>
              <span
                className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${collapsedMode
                  ? "max-w-0 opacity-0 -translate-x-2 pointer-events-none"
                  : "max-w-[150px] opacity-100 translate-x-0 ml-3"
                  }`}
              >
                {text}
              </span>
              {isExpired && !collapsedMode && (
                <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 ml-auto shrink-0" />
              )}
              {collapsedMode && (
                <div className="pointer-events-none fixed left-[68px] px-2.5 py-1 rounded-md bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-50 flex items-center gap-1.5">
                  <span>{text}</span>
                  {isExpired && <Lock className="w-3 h-3 text-amber-400" />}
                </div>
              )}
            </NavLink>
          </li>
        ))}

        {user?.role === "org_admin" && (
          <>
            <li className="pt-2">
              <div className="border-t border-slate-100 dark:border-slate-800 my-1 mx-1" />
            </li>
            <li>
              <NavLink
                to="/organization"
                className={({ isActive }) =>
                  [
                    "group relative flex items-center h-10 px-2.5 rounded-lg transition-colors overflow-hidden",
                    isExpired ? "opacity-60 hover:opacity-80" : "",
                    isActive
                      ? "bg-sky-50 dark:bg-slate-800/80 text-sky-600 dark:text-sky-400 font-semibold border-l-[3px] border-sky-500 pl-[7px]"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50",
                  ].join(" ")
                }
                onClick={() => isMobile && setMobileOpen(false)}
              >
                <div className="w-6 h-6 shrink-0 flex items-center justify-center text-sky-500 transition-transform duration-200 group-hover:scale-110">
                  <Users className="w-5 h-5" />
                </div>
                <span
                  className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${collapsedMode
                    ? "max-w-0 opacity-0 -translate-x-2 pointer-events-none"
                    : "max-w-[150px] opacity-100 translate-x-0 ml-3"
                    }`}
                >
                  Manage Team
                </span>
                {isExpired && !collapsedMode && (
                  <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 ml-auto shrink-0" />
                )}
                {collapsedMode && (
                  <div className="pointer-events-none fixed left-[68px] px-2.5 py-1 rounded-md bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-50 flex items-center gap-1.5">
                    <span>Manage Team</span>
                    {isExpired && <Lock className="w-3 h-3 text-amber-400" />}
                  </div>
                )}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/subscription"
                className={({ isActive }) =>
                  [
                    "group relative flex items-center h-10 px-2.5 rounded-lg transition-colors overflow-hidden",
                    isExpired
                      ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 font-medium border border-amber-500/30"
                      : isActive
                        ? "bg-sky-50 dark:bg-slate-800/80 text-sky-600 dark:text-sky-400 font-semibold border-l-[3px] border-sky-500 pl-[7px]"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50",
                  ].join(" ")
                }
                onClick={() => isMobile && setMobileOpen(false)}
              >
                <div className="w-6 h-6 shrink-0 flex items-center justify-center text-sky-500 transition-transform duration-200 group-hover:scale-110">
                  <CreditCard className="w-5 h-5" />
                </div>
                <span
                  className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${collapsedMode
                    ? "max-w-0 opacity-0 -translate-x-2 pointer-events-none"
                    : "max-w-[150px] opacity-100 translate-x-0 ml-3"
                    }`}
                >
                  Plans & Billing
                </span>
                {isExpired && !collapsedMode && (
                  <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                    Renew
                  </span>
                )}
                {collapsedMode && (
                  <div className="pointer-events-none fixed left-[68px] px-2.5 py-1 rounded-md bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-50 flex items-center gap-1.5">
                    <span>Plans & Billing</span>
                    {isExpired && (
                      <span className="text-[10px] text-amber-400 font-bold">
                        Renew
                      </span>
                    )}
                  </div>
                )}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/workspace-settings"
                className={({ isActive }) =>
                  [
                    "group relative flex items-center h-10 px-2.5 rounded-lg transition-colors overflow-hidden",
                    isExpired ? "opacity-60 hover:opacity-80" : "",
                    isActive
                      ? "bg-sky-50 dark:bg-slate-800/80 text-sky-600 dark:text-sky-400 font-semibold border-l-[3px] border-sky-500 pl-[7px]"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50",
                  ].join(" ")
                }
                onClick={() => isMobile && setMobileOpen(false)}
              >
                <div className="w-6 h-6 shrink-0 flex items-center justify-center text-sky-500 transition-transform duration-200 group-hover:scale-110">
                  <Building className="w-5 h-5" />
                </div>
                <span
                  className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${collapsedMode
                    ? "max-w-0 opacity-0 -translate-x-2 pointer-events-none"
                    : "max-w-[150px] opacity-100 translate-x-0 ml-3"
                    }`}
                >
                  Workspace Settings
                </span>
                {isExpired && !collapsedMode && (
                  <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 ml-auto shrink-0" />
                )}
                {collapsedMode && (
                  <div className="pointer-events-none fixed left-[68px] px-2.5 py-1 rounded-md bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-50 flex items-center gap-1.5">
                    <span>Workspace Settings</span>
                    {isExpired && <Lock className="w-3 h-3 text-amber-400" />}
                  </div>
                )}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/role-management"
                className={({ isActive }) =>
                  [
                    "group relative flex items-center h-10 px-2.5 rounded-lg transition-colors overflow-hidden",
                    isExpired ? "opacity-60 hover:opacity-80" : "",
                    isActive
                      ? "bg-sky-50 dark:bg-slate-800/80 text-sky-600 dark:text-sky-400 font-semibold border-l-[3px] border-sky-500 pl-[7px]"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50",
                  ].join(" ")
                }
                onClick={() => isMobile && setMobileOpen(false)}
              >
                <div className="w-6 h-6 shrink-0 flex items-center justify-center text-sky-500 transition-transform duration-200 group-hover:scale-110">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span
                  className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${collapsedMode
                    ? "max-w-0 opacity-0 -translate-x-2 pointer-events-none"
                    : "max-w-[150px] opacity-100 translate-x-0 ml-3"
                    }`}
                >
                  Roles & Permissions
                </span>
                {isExpired && !collapsedMode && (
                  <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 ml-auto shrink-0" />
                )}
                {collapsedMode && (
                  <div className="pointer-events-none fixed left-[68px] px-2.5 py-1 rounded-md bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-50 flex items-center gap-1.5">
                    <span>Roles & Permissions</span>
                    {isExpired && <Lock className="w-3 h-3 text-amber-400" />}
                  </div>
                )}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/audit-logs"
                className={({ isActive }) =>
                  [
                    "group relative flex items-center h-10 px-2.5 rounded-lg transition-colors overflow-hidden",
                    isExpired ? "opacity-60 hover:opacity-80" : "",
                    isActive
                      ? "bg-sky-50 dark:bg-slate-800/80 text-sky-600 dark:text-sky-400 font-semibold border-l-[3px] border-sky-500 pl-[7px]"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50",
                  ].join(" ")
                }
                onClick={() => isMobile && setMobileOpen(false)}
              >
                <div className="w-6 h-6 shrink-0 flex items-center justify-center text-sky-500 transition-transform duration-200 group-hover:scale-110">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <span
                  className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${collapsedMode
                    ? "max-w-0 opacity-0 -translate-x-2 pointer-events-none"
                    : "max-w-[150px] opacity-100 translate-x-0 ml-3"
                    }`}
                >
                  Audit Logs
                </span>
                {isExpired && !collapsedMode && (
                  <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 ml-auto shrink-0" />
                )}
                {collapsedMode && (
                  <div className="pointer-events-none fixed left-[68px] px-2.5 py-1 rounded-md bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-50 flex items-center gap-1.5">
                    <span>Audit Logs</span>
                    {isExpired && <Lock className="w-3 h-3 text-amber-400" />}
                  </div>
                )}
              </NavLink>
            </li>
          </>
        )}
      </ul>
    );
  };

  return (
    <>
      {/* DESKTOP COLLAPSIBLE SIDEBAR */}
      <aside
        className={`hidden lg:flex flex-col fixed top-[52px] left-0 h-[calc(100vh-52px)] ${isCollapsed ? "w-16" : "w-60"
          } bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-xs z-30 transition-[width] duration-300 ease-in-out overflow-hidden`}
      >
        {/* Industry standard Header Row with Inside Collapse Button (Figma / Jira / Linear style) */}
        {onToggleCollapse && (
          <div className="h-12 px-3 flex items-center justify-end border-b border-slate-100 dark:border-slate-800 shrink-0">
            <button
              onClick={onToggleCollapse}
              className={`p-1.5 rounded-lg text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer ${isCollapsed ? "mx-auto" : "ml-auto"
                }`}
              title={isCollapsed ? "Expand sidebar ( [ )" : "Collapse sidebar ( [ )"}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="w-4.5 h-4.5" />
              ) : (
                <PanelLeftClose className="w-4.5 h-4.5" />
              )}
            </button>
          </div>
        )}

        {/* Navigation items list */}
        <div className="py-3 px-2.5 space-y-1 overflow-y-auto flex-1 scrollbar-thin">
          {renderNavLinks()}
        </div>
      </aside>

      {/* MOBILE MENU BUTTON (fallback for unparented/standalone views) */}
      {!isControlled && !mobileOpen && (
        <button
          onClick={() => setMobileOpen(true)}
          className="fixed lg:hidden top-16 left-4 z-40 bg-sky-500 text-white p-2.5 rounded-full shadow-lg hover:bg-sky-600 transition-all cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden animate-in fade-in duration-200">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div
            className="absolute top-0 left-0 w-72 max-w-[85vw] h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl z-50 p-4 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col flex-1 min-h-0 space-y-3">
              {/* Drawer Brand Header */}
              <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
                <PlanMateLogo size={26} showText textClassName="text-base font-bold text-sky-500" />
                <button
                  className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links Scroll Container */}
              <div className="overflow-y-auto flex-1 scrollbar-thin pr-1">
                {renderNavLinks(true)}
              </div>
            </div>

            {/* Bottom Section: User Info, Theme Toggle, Settings & Logout */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 shrink-0 space-y-2.5">
              {user && (
                <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                  {user.avatar ? (
                    <img src={user.avatar} alt="Avatar" className="w-8 h-8 rounded-full shadow-2xs" />
                  ) : (
                    <div className="w-8 h-8 flex items-center justify-center rounded-full bg-sky-500 text-white font-semibold text-xs shadow-2xs">
                      {user.name?.[0]?.toUpperCase() || "U"}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-tight">
                      {user.name}
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate leading-tight">
                      {user.email}
                    </p>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
                    {user.role === "org_admin" ? "Admin" : "Member"}
                  </span>
                </div>
              )}

              {/* Actions Row: Dark Mode & Profile Settings */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  {isDark ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-sky-500" />
                      <span>Dark</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate(ROUTES.PROFILE);
                  }}
                  className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-sky-500" />
                  <span>Settings</span>
                </button>
              </div>

              {/* Logout Button */}
              {onLogout && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="w-full h-9 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/40 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default React.memo(Sidebar);
