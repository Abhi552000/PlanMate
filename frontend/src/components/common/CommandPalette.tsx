import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Home,
  ListChecks,
  Zap,
  Calendar,
  BarChart2,
  Users,
  CreditCard,
  Building,
  ShieldCheck,
  ClipboardList,
  User,
  Moon,
  CornerDownLeft,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { taskService } from "../../services/taskService";
import { COMMAND_PALETTE_TEXTS } from "../../constants/uiTexts";
import { ROUTES } from "../../constants/routeConstant";

interface PaletteItem {
  id: string;
  group: "Pages" | "Actions" | "Tickets";
  label: string;
  sublabel?: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

export const CommandPalette: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [tickets, setTickets] = useState<any[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  // Global Cmd/Ctrl + K & custom trigger event
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const handleOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("open-command-palette", handleOpenEvent);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("open-command-palette", handleOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setDebouncedQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 200);
    return () => clearTimeout(timer);
  }, [query]);

  // Search tickets from backend when query has >= 2 chars
  useEffect(() => {
    if (!open || debouncedQuery.length < 2) {
      setTickets([]);
      return;
    }
    let cancelled = false;
    setLoadingTickets(true);
    const params = new URLSearchParams({ search: debouncedQuery });
    taskService
      .getTasks(params)
      .then((res: any) => {
        if (cancelled) return;
        const list = Array.isArray(res?.tasks) ? res.tasks : Array.isArray(res) ? res : [];
        setTickets(list.slice(0, 6));
      })
      .catch(() => {
        if (!cancelled) setTickets([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingTickets(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, debouncedQuery]);

  const toggleTheme = () => {
    const html = document.documentElement;
    if (html.classList.contains("dark")) {
      html.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else {
      html.classList.add("dark");
      localStorage.setItem("theme", "dark");
    }
  };

  const isOrgAdmin = currentUser?.role === "org_admin";

  const staticItems = useMemo<PaletteItem[]>(() => {
    const nav = (path: string) => () => {
      setOpen(false);
      navigate(path);
    };
    const list: PaletteItem[] = [
      { id: "p-dash", group: "Pages", label: "Dashboard", icon: <Home className="w-4 h-4" />, onSelect: nav("/") },
      { id: "p-backlog", group: "Pages", label: "Backlog", icon: <ListChecks className="w-4 h-4" />, onSelect: nav("/backlog") },
      { id: "p-sprint", group: "Pages", label: "Active Sprint", icon: <Zap className="w-4 h-4" />, onSelect: nav("/active-sprint") },
      { id: "p-cal", group: "Pages", label: "Calendar", icon: <Calendar className="w-4 h-4" />, onSelect: nav("/calendar") },
      { id: "p-rep", group: "Pages", label: "Reports", icon: <BarChart2 className="w-4 h-4" />, onSelect: nav("/reports") },
      { id: "p-prof", group: "Pages", label: "Account Settings", icon: <User className="w-4 h-4" />, onSelect: nav(ROUTES.PROFILE) },
    ];
    if (isOrgAdmin) {
      list.push(
        { id: "p-org", group: "Pages", label: "Manage Team", icon: <Users className="w-4 h-4" />, onSelect: nav("/organization") },
        { id: "p-sub", group: "Pages", label: "Plans & Billing", icon: <CreditCard className="w-4 h-4" />, onSelect: nav("/subscription") },
        { id: "p-ws", group: "Pages", label: "Workspace Settings", icon: <Building className="w-4 h-4" />, onSelect: nav("/workspace-settings") },
        { id: "p-role", group: "Pages", label: "Roles & Permissions", icon: <ShieldCheck className="w-4 h-4" />, onSelect: nav("/role-management") },
        { id: "p-audit", group: "Pages", label: "Audit Logs", icon: <ClipboardList className="w-4 h-4" />, onSelect: nav("/audit-logs") }
      );
    }
    list.push({
      id: "a-theme",
      group: "Actions",
      label: COMMAND_PALETTE_TEXTS.ACTION_TOGGLE_THEME,
      icon: <Moon className="w-4 h-4" />,
      onSelect: () => {
        toggleTheme();
        setOpen(false);
      },
    });
    return list;
  }, [isOrgAdmin, navigate]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const filteredStatic = q
      ? staticItems.filter((item) => item.label.toLowerCase().includes(q))
      : staticItems;

    const ticketItems: PaletteItem[] = tickets.map((t) => ({
      id: `t-${t._id}`,
      group: "Tickets",
      label: t.title,
      sublabel: t.key || `PM-${t._id?.slice(-4).toUpperCase()}`,
      icon: <ListChecks className="w-4 h-4 text-sky-500" />,
      onSelect: () => {
        setOpen(false);
        navigate(`/task/${t._id}`);
      },
    }));

    return [...ticketItems, ...filteredStatic];
  }, [query, staticItems, tickets, navigate]);

  useEffect(() => {
    setActiveIndex(0);
  }, [items.length]);

  if (!open) return null;

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(1, items.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + Math.max(1, items.length)) % Math.max(1, items.length));
    } else if (e.key === "Enter" && items[activeIndex]) {
      e.preventDefault();
      items[activeIndex].onSelect();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-[1px] flex items-start justify-center pt-[12vh] px-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-gray-100 dark:border-gray-800">
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={COMMAND_PALETTE_TEXTS.PLACEHOLDER}
            className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none"
          />
          <kbd className="text-[10px] font-semibold text-gray-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto py-2">
          {loadingTickets && (
            <p className="px-4 py-2 text-xs text-gray-400">
              {COMMAND_PALETTE_TEXTS.LOADING_TICKETS}
            </p>
          )}
          {items.length === 0 && !loadingTickets ? (
            <p className="px-4 py-8 text-center text-xs text-gray-400">
              {COMMAND_PALETTE_TEXTS.EMPTY_RESULTS}
            </p>
          ) : (
            items.map((item, idx) => {
              const prevGroup = idx > 0 ? items[idx - 1].group : null;
              const isActive = idx === activeIndex;
              return (
                <React.Fragment key={item.id}>
                  {item.group !== prevGroup && (
                    <div className="px-4 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={item.onSelect}
                    className={`w-full px-4 py-2 flex items-center justify-between gap-3 text-left text-xs transition-colors cursor-pointer ${
                      isActive
                        ? "bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300"
                        : "text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="shrink-0 opacity-75">{item.icon}</span>
                      {item.sublabel && (
                        <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 shrink-0">
                          {item.sublabel}
                        </span>
                      )}
                      <span className="truncate font-medium">{item.label}</span>
                    </span>
                    {isActive && <CornerDownLeft className="w-3.5 h-3.5 shrink-0 opacity-60" />}
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-gray-50/70 dark:bg-gray-950/40 border-t border-gray-100 dark:border-gray-800 flex items-center gap-4 text-[10px] text-gray-400">
          <span>↑↓ {COMMAND_PALETTE_TEXTS.FOOTER_NAVIGATE}</span>
          <span>↵ {COMMAND_PALETTE_TEXTS.FOOTER_OPEN}</span>
          <span>ESC {COMMAND_PALETTE_TEXTS.FOOTER_CLOSE}</span>
        </div>
      </div>
    </div>
  );
};
