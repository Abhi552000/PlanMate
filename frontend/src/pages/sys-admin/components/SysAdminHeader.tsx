import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Menu, Sun, Moon } from "lucide-react";
import { SysAdminHeaderProps } from "../../../types";
import { PlanMateLogo } from "../../../components/common/PlanMateLogo";
import { SYSADMIN_HEADER_TEXTS } from "../../../constants/billingTexts";

export const SysAdminHeader: React.FC<SysAdminHeaderProps> = ({
  user,
  onLogout,
  onToggleMobileMenu,
}) => {
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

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

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-gray-800 font-sans shrink-0">
      <div className="flex flex-row items-center justify-between gap-2 md:gap-4 px-3 sm:px-6 lg:px-8 h-[52px] w-full">
        {/* BRAND LOGO & BADGE */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {onToggleMobileMenu && (
            <button
              onClick={onToggleMobileMenu}
              className="lg:hidden p-1.5 -ml-1 text-gray-500 hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
              aria-label={SYSADMIN_HEADER_TEXTS.ARIA_OPEN_MENU}
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-2 select-none">
            <PlanMateLogo size={28} showText textClassName="text-base sm:text-xl font-bold tracking-tight" />
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-bold uppercase bg-sky-50 dark:bg-gray-800 text-sky-600 dark:text-sky-400 rounded-full border border-sky-100 dark:border-gray-700 tracking-wider">
            {SYSADMIN_HEADER_TEXTS.BADGE_SYS_ADMIN}
          </span>
        </div>

        {/* RIGHT CONTROLS */}
        <div className="flex items-center gap-2 sm:gap-3 ml-auto">
          {/* Dark mode toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-1.5 text-gray-600 dark:text-gray-400 hover:text-sky-500 dark:hover:text-sky-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 rounded-full cursor-pointer text-sm"
            aria-label={SYSADMIN_HEADER_TEXTS.ARIA_TOGGLE_DARK_MODE}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-500" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            )}
          </button>

          {/* Profile Dropdown (matching Admin & Member navbar) */}
          <div ref={menuRef} className="relative pl-2 border-l border-gray-200 dark:border-gray-800">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 px-1.5 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
            >
              <div className="w-7.5 h-7.5 flex items-center justify-center rounded-full bg-sky-500 text-white font-semibold text-xs shrink-0">
                {user?.name?.[0]?.toUpperCase() || "A"}
              </div>
              <div className="text-left hidden md:block text-xs max-w-[200px] lg:max-w-[240px]">
                <p className="font-medium text-gray-800 dark:text-gray-200 truncate whitespace-nowrap leading-tight">
                  {user?.name || SYSADMIN_HEADER_TEXTS.DEFAULT_ADMIN_NAME}
                </p>
                <p className="text-gray-500 dark:text-gray-400 font-normal truncate whitespace-nowrap text-[10px] leading-tight">
                  {user?.email || SYSADMIN_HEADER_TEXTS.DEFAULT_ADMIN_EMAIL}
                </p>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-lg py-1.5 z-50">
                <div className="px-3.5 py-2 border-b border-gray-100 dark:border-gray-800">
                  <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate">
                    {user?.name || SYSADMIN_HEADER_TEXTS.DEFAULT_ADMIN_NAME}
                  </p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                    {user?.email || SYSADMIN_HEADER_TEXTS.DEFAULT_ADMIN_EMAIL}
                  </p>
                </div>

                <div className="p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
                    <span>{SYSADMIN_HEADER_TEXTS.BTN_LOGOUT}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
