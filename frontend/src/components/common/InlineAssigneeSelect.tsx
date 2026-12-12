import React, { useState, useEffect, useRef } from "react";
import { User, Check } from "lucide-react";
import { toast } from "react-toastify";
import { orgService } from "../../services/orgService";
import { taskService } from "../../services/taskService";

interface InlineAssigneeSelectProps {
  taskId: string;
  assignee: any;
  onUpdated?: () => void;
}

let cachedMembers: { _id: string; name: string }[] | null = null;
let fetchPromise: Promise<{ _id: string; name: string }[]> | null = null;

const loadMembers = async () => {
  if (cachedMembers) return cachedMembers;
  if (!fetchPromise) {
    fetchPromise = orgService
      .getOrgMembers()
      .then((res: any) => {
        const list = Array.isArray(res?.members)
          ? res.members
          : Array.isArray(res?.users)
          ? res.users
          : Array.isArray(res)
          ? res
          : [];
        cachedMembers = list;
        return list;
      })
      .catch(() => {
        fetchPromise = null;
        return [];
      });
  }
  return fetchPromise;
};

export const InlineAssigneeSelect: React.FC<InlineAssigneeSelectProps> = ({
  taskId,
  assignee,
  onUpdated,
}) => {
  const [open, setOpen] = useState(false);
  const [members, setMembers] = useState<{ _id: string; name: string }[]>(cachedMembers || []);
  const [saving, setSaving] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentId =
    typeof assignee === "object" && assignee !== null ? assignee._id || "" : assignee || "";
  const currentName =
    typeof assignee === "object" && assignee !== null ? assignee.name || "" : "";

  const getInitials = (name: string) =>
    name
      ? name
          .split(/\s+/)
          .map((n: string) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2)
      : "";

  const initials = getInitials(currentName);

  useEffect(() => {
    if (open && members.length === 0) {
      loadMembers().then(setMembers);
    }
  }, [open, members.length]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const handleSelect = async (nextId: string) => {
    if (nextId === currentId) {
      setOpen(false);
      return;
    }
    setSaving(true);
    try {
      await taskService.updateTask(taskId, { assignee: nextId || null });
      onUpdated?.();
      setOpen(false);
    } catch {
      toast.error("Failed to update assignee");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={containerRef} className="relative inline-flex shrink-0">
      <button
        type="button"
        disabled={saving}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        title={
          currentName
            ? `Assigned to ${currentName} (click to change)`
            : "Unassigned (click to assign)"
        }
        className="w-6 h-6 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 flex items-center justify-center font-bold text-[9px] border border-sky-200 dark:border-gray-700 uppercase shrink-0 hover:ring-2 hover:ring-sky-300 transition-all cursor-pointer disabled:opacity-60"
      >
        {initials || <User className="w-3 h-3 text-gray-500 dark:text-gray-400" />}
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute left-0 top-full mt-1.5 z-50 w-48 max-h-56 overflow-y-auto bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1"
        >
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSelect("")}
            className="w-full px-3 py-1.5 text-left text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-between gap-2 cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <span className="w-5 h-5 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                <User className="w-3 h-3 text-gray-400" />
              </span>
              <span>Unassigned</span>
            </span>
            {!currentId && <Check className="w-3.5 h-3.5 text-sky-600 shrink-0" />}
          </button>

          {members.map((m) => (
            <button
              key={m._id}
              type="button"
              disabled={saving}
              onClick={() => handleSelect(m._id)}
              className="w-full px-3 py-1.5 text-left text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <span className="w-5 h-5 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 flex items-center justify-center font-bold text-[8px] shrink-0">
                  {getInitials(m.name)}
                </span>
                <span className="truncate">{m.name}</span>
              </span>
              {currentId === m._id && <Check className="w-3.5 h-3.5 text-sky-600 shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
