import React from "react";
import { Edit, ArrowLeft, ArrowRight, Bug, BookOpen, Award, CheckSquare } from "lucide-react";
import { ITask, KanbanCardProps } from "../../types";
import { getPriorityStyle } from "../../utils";
import { MentionText } from "../MentionText";
import { stripHtml } from "../../utils/htmlSanitizer";

const getIssueTypeIcon = (type?: string) => {
  switch (type?.toLowerCase()) {
    case "bug":
      return <Bug className="w-3.5 h-3.5 text-rose-500 fill-rose-500/20" />;
    case "story":
      return <BookOpen className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500/20" />;
    case "epic":
      return <Award className="w-3.5 h-3.5 text-purple-500 fill-purple-500/20" />;
    default:
      return <CheckSquare className="w-3.5 h-3.5 text-sky-500 fill-sky-500/20" />;
  }
};

const getIssueTypeLeftBorder = (type?: string) => {
  switch (type?.toLowerCase()) {
    case "bug":
      return "border-l-4 border-l-rose-500 border-y-sky-100 dark:border-y-gray-800 border-r-sky-100 dark:border-r-gray-800";
    case "story":
      return "border-l-4 border-l-emerald-500 border-y-sky-100 dark:border-y-gray-800 border-r-sky-100 dark:border-r-gray-800";
    case "epic":
      return "border-l-4 border-l-purple-500 border-y-sky-100 dark:border-y-gray-800 border-r-sky-100 dark:border-r-gray-800";
    default:
      return "border-l-4 border-l-sky-500 border-y-sky-100 dark:border-y-gray-800 border-r-sky-100 dark:border-r-gray-800";
  }
};

export const KanbanCard: React.FC<KanbanCardProps> = React.memo(({
  task,
  col,
  columns,
  navigate,
  handleDragStart,
  handleStatusTransition,
}) => {
  const type = task.issueType || "Task";

  return (
    <div
      draggable
      onDragStart={(e) => handleDragStart(e, task._id)}
      className={`[content-visibility:auto] [contain-intrinsic-size:0_130px] bg-white dark:bg-gray-950 border rounded-lg p-3.5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-3 group cursor-grab active:cursor-grabbing ${getIssueTypeLeftBorder(
        type
      )}`}
    >
      <div>
        {/* Top Row: Type & Actions */}
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            {getIssueTypeIcon(type)}
            <span
              onClick={() => navigate(`/task/${task._id}`)}
              className="text-[11px] font-bold tracking-wider uppercase text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded border border-sky-200/80 dark:border-sky-800 hover:underline cursor-pointer"
            >
              {task.key || `PM-${task._id ? task._id.slice(-4).toUpperCase() : "TASK"}`}
            </span>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => navigate(`/task/${task._id}`)}
              className="p-1 text-gray-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-gray-800 rounded transition-colors cursor-pointer"
              title="Open Issue"
              aria-label={`Open issue ${task.title}`}
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 leading-tight">
          {task.title}
        </h3>

        {/* Description */}
        {task.description && (() => {
          const plainDesc = stripHtml(task.description);
          return plainDesc ? (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
              <MentionText text={plainDesc} />
            </p>
          ) : null;
        })()}

        {/* Labels */}
        {task.labels && task.labels.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 mt-1.5">
            {task.labels.map((lbl, idx) => (
              <span
                key={idx}
                className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-sky-900/40"
              >
                {lbl}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Row: Attributes & Transitions */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-50 dark:border-gray-800 mt-1">
        <div className="flex items-center gap-2 min-w-0">
          {/* Priority */}
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${getPriorityStyle(task.priority)}`}>
            {task.priority || "Low"}
          </span>

          {/* Assignee Avatar */}
          {task.assignee && (
            <div
              className="w-5 h-5 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-400 flex items-center justify-center font-extrabold text-[8px] border border-sky-200 dark:border-gray-800 uppercase shrink-0"
              title={`Assigned to: ${typeof task.assignee === "object" ? task.assignee.name : "Team Member"}`}
            >
              {typeof task.assignee === "object" && task.assignee.name
                ? task.assignee.name
                    .split(/\s+/)
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2)
                : "U"}
            </div>
          )}
        </div>

        {/* Column transition controls */}
        <div className="flex items-center gap-1">
          {columns.indexOf(col) > 0 && (
            <button
              onClick={() => {
                const prevIdx = columns.indexOf(col) - 1;
                handleStatusTransition(task._id, columns[prevIdx]);
              }}
              className="p-1 bg-sky-50 dark:bg-sky-950 hover:bg-sky-100 dark:hover:bg-sky-900 text-sky-600 rounded transition-colors cursor-pointer"
              title="Move Left"
              aria-label="Move issue left"
            >
              <ArrowLeft className="w-3 h-3" />
            </button>
          )}
          {columns.indexOf(col) < columns.length - 1 && (
            <button
              onClick={() => {
                const nextIdx = columns.indexOf(col) + 1;
                handleStatusTransition(task._id, columns[nextIdx]);
              }}
              className="p-1 bg-sky-50 dark:bg-sky-950 hover:bg-sky-100 dark:hover:bg-sky-900 text-sky-600 rounded transition-colors cursor-pointer"
              title="Move Right"
              aria-label="Move issue right"
            >
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
});
