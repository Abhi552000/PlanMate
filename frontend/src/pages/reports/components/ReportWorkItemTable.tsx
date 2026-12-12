import React, { useState, useMemo } from "react";
import {
  Download,
  Search,
  Bug,
  BookOpen,
  Award,
  CheckSquare,
  ArrowUp,
  Minus,
  ArrowDown,
  ExternalLink,
} from "lucide-react";
import { ITask, ReportWorkItemTableProps } from "../../../types";
import { getPriorityStyle } from "../../../utils";
import { taskService } from "../../../services/taskService";
import { useBoard } from "../../../context/BoardContext";
import { toast } from "react-toastify";
import {
  FilterSelect,
  SearchInput,
  DataTable,
  DataTableColumn,
} from "../../../components/ui";
import { REPORT_TABLE_TEXTS, REPORT_WORK_ITEM_EXTRA_TEXTS } from "../../../constants/uiTexts";

export const ReportWorkItemTable: React.FC<ReportWorkItemTableProps> = ({
  tasks,
  loading = false,
  onSelectTask,
}) => {
  const [search, setSearch] = useState("");
  const { currentBoard } = useBoard();
  const statusOptions =
    currentBoard?.statuses && currentBoard.statuses.length > 0
      ? currentBoard.statuses
      : ["To Do", "In Progress", "In Review", "Done"];

  const [selectedType, setSelectedType] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const typeOptions = useMemo(() => [
    { label: "All", value: "all" },
    { label: "Task", value: "Task" },
    { label: "Bug", value: "Bug" },
    { label: "Story", value: "Story" },
    { label: "Epic", value: "Epic" },
  ], []);

  const priorityOptions = useMemo(() => [
    { label: "All", value: "all" },
    { label: "High", value: "High" },
    { label: "Medium", value: "Medium" },
    { label: "Low", value: "Low" },
  ], []);

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchSearch =
        search === "" ||
        t.title?.toLowerCase().includes(search.toLowerCase()) ||
        (t.key && t.key.toLowerCase().includes(search.toLowerCase())) ||
        (t._id && t._id.toLowerCase().includes(search.toLowerCase()));

      const matchType =
        selectedType === "all" ||
        (t.issueType || "Task").toLowerCase() === selectedType.toLowerCase();

      const matchPriority =
        selectedPriority === "all" ||
        (t.priority || "Low").toLowerCase() === selectedPriority.toLowerCase();

      const matchStatus =
        selectedStatus === "all" ||
        (t.status || "To Do").toLowerCase() === selectedStatus.toLowerCase();

      return matchSearch && matchType && matchPriority && matchStatus;
    });
  }, [tasks, search, selectedType, selectedPriority, selectedStatus]);

  // Pagination
  const totalItems = filteredTasks.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const paginatedTasks = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTasks.slice(start, start + pageSize);
  }, [filteredTasks, currentPage, pageSize]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ["Work item key", "Work type", "Work item priority", "Status", "Assignee", "Issue summary"];
    const rows = filteredTasks.map((t) => {
      const key = t.key || (t._id ? `PM-${t._id.slice(-4).toUpperCase()}` : "TASK");
      const type = t.issueType || "Task";
      const priority = t.priority || "Low";
      const status = t.status || (t.completed ? "Done" : "To Do");
      const assignee =
        typeof t.assignee === "object" && t.assignee?.name
          ? t.assignee.name
          : "Unassigned";
      const summary = `"${(t.title || "").replace(/"/g, '""')}"`;
      return [key, type, priority, status, assignee, summary].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `planmate_work_items_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getWorkTypeIcon = (type?: string) => {
    switch (type?.toLowerCase()) {
      case "bug":
        return <Bug className="w-4 h-4 text-rose-500 fill-rose-500/20 shrink-0" />;
      case "story":
        return <BookOpen className="w-4 h-4 text-emerald-500 fill-emerald-500/20 shrink-0" />;
      case "epic":
        return <Award className="w-4 h-4 text-purple-500 fill-purple-500/20 shrink-0" />;
      default:
        return <CheckSquare className="w-4 h-4 text-sky-500 fill-sky-500/20 shrink-0" />;
    }
  };

  const getPriorityIcon = (priority?: string) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return <ArrowUp className="w-3.5 h-3.5 text-rose-500 shrink-0" />;
      case "medium":
        return <Minus className="w-3.5 h-3.5 text-amber-500 shrink-0" />;
      default:
        return <ArrowDown className="w-3.5 h-3.5 text-emerald-500 shrink-0" />;
    }
  };

  return (
    <DataTable
      data={paginatedTasks}
      loading={loading && paginatedTasks.length === 0}
      emptyMessage={REPORT_TABLE_TEXTS.EMPTY_REPORTS}
      onRowClick={(t) => onSelectTask?.(t)}
      pagination={{ currentPage, totalPages, onPageChange: setCurrentPage }}
      header={
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {REPORT_TABLE_TEXTS.TITLE}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <SearchInput
              value={search}
              onChange={(val) => {
                setSearch(val);
                setCurrentPage(1);
              }}
              placeholder={REPORT_WORK_ITEM_EXTRA_TEXTS.SEARCH_PLACEHOLDER}
              className="w-44 sm:w-56"
            />
            <FilterSelect
              label={REPORT_WORK_ITEM_EXTRA_TEXTS.FILTER_TYPE_LABEL}
              value={selectedType}
              options={typeOptions}
              onChange={(val) => {
                setSelectedType(val);
                setCurrentPage(1);
              }}
            />
            <FilterSelect
              label={REPORT_WORK_ITEM_EXTRA_TEXTS.FILTER_PRIORITY_LABEL}
              value={selectedPriority}
              options={priorityOptions}
              onChange={(val) => {
                setSelectedPriority(val);
                setCurrentPage(1);
              }}
            />
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 transition-colors cursor-pointer"
              title={REPORT_WORK_ITEM_EXTRA_TEXTS.EXPORT_TITLE}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{REPORT_TABLE_TEXTS.BTN_EXPORT_CSV}</span>
            </button>
          </div>
        </div>
      }
      columns={[
        {
          key: "key",
          header: REPORT_TABLE_TEXTS.COL_KEY,
          render: (t: any) => {
            const key = t.key || (t._id ? `PM-${t._id.slice(-4).toUpperCase()}` : "TASK");
            return (
              <span className="font-bold text-sky-600 dark:text-sky-400 flex items-center gap-1">
                {key}
                <ExternalLink className="w-3 h-3 opacity-60" />
              </span>
            );
          },
        },
        {
          key: "issueType",
          header: REPORT_TABLE_TEXTS.COL_TYPE,
          render: (t: any) => {
            const type = t.issueType || "Task";
            return (
              <div className="flex items-center gap-1.5 font-medium text-gray-700 dark:text-gray-300">
                {getWorkTypeIcon(type)}
                <span>{type}</span>
              </div>
            );
          },
        },
        {
          key: "priority",
          header: REPORT_TABLE_TEXTS.COL_PRIORITY,
          render: (t: any) => {
            const priority = t.priority || "Low";
            return (
              <div className="flex items-center gap-1.5 font-medium">
                {getPriorityIcon(priority)}
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border uppercase ${getPriorityStyle(priority)}`}>
                  {priority}
                </span>
              </div>
            );
          },
        },
        {
          key: "title",
          header: REPORT_TABLE_TEXTS.COL_SUMMARY,
          className: "max-w-md whitespace-normal",
          render: (t: any) => (
            <p className="font-medium text-gray-800 dark:text-gray-200 line-clamp-1">
              {t.title}
            </p>
          ),
        },
        {
          key: "status",
          header: REPORT_TABLE_TEXTS.COL_STATUS,
          render: (t: any) => {
            const status = t.status || (t.completed ? "Done" : "To Do");
            return (
              <select
                value={status}
                onClick={(e) => e.stopPropagation()}
                onChange={async (e) => {
                  e.stopPropagation();
                  const nextStatus = e.target.value;
                  try {
                    await taskService.updateTask(t._id, {
                      status: nextStatus,
                      completed: nextStatus === "Done",
                    });
                    t.status = nextStatus;
                    toast.success(`Status updated to "${nextStatus}"`);
                  } catch {
                    toast.error("Failed to update status");
                  }
                }}
                aria-label="Change task status"
                className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-1 focus:ring-sky-500 cursor-pointer"
              >
                {statusOptions.map((st: string) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            );
          },
        },
        {
          key: "assignee",
          header: REPORT_TABLE_TEXTS.COL_ASSIGNEE,
          className: "text-gray-600 dark:text-gray-400",
          render: (t: any) =>
            typeof t.assignee === "object" && t.assignee?.name ? t.assignee.name : "Unassigned",
        },
      ] as DataTableColumn<any>[]}
    />
  );
};
