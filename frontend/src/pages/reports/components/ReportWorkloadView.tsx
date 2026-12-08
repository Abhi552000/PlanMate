import React, { useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { ITask } from "../../../types";
import {
  TableCard,
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableEmpty,
  SearchInput,
  Pagination,
  Button,
} from "../../../components/ui";

const ITEMS_PER_PAGE = 10;

interface ReportWorkloadViewProps {
  tasks: ITask[];
}

interface MemberWorkload {
  id: string;
  name: string;
  assigned: number;
  completed: number;
  storyPoints: number;
  estimatedHours: number;
  loggedHours: number;
}

export const ReportWorkloadView: React.FC<ReportWorkloadViewProps> = ({ tasks }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const rows = useMemo<MemberWorkload[]>(() => {
    const map = new Map<string, MemberWorkload>();

    tasks.forEach((t: any) => {
      const assigneeObj = typeof t.assignee === "object" && t.assignee !== null ? t.assignee : null;
      const id = assigneeObj?._id || (typeof t.assignee === "string" ? t.assignee : "unassigned");
      const name = assigneeObj?.name || (id === "unassigned" ? "Unassigned" : "Member");

      if (!map.has(id)) {
        map.set(id, {
          id,
          name,
          assigned: 0,
          completed: 0,
          storyPoints: 0,
          estimatedHours: 0,
          loggedHours: 0,
        });
      }

      const entry = map.get(id)!;
      entry.assigned += 1;
      if (t.completed || t.status === "Done") {
        entry.completed += 1;
      }
      entry.storyPoints += Number(t.storyPoints) || 0;
      entry.estimatedHours += Number(t.originalEstimate) || 0;
      entry.loggedHours += Number(t.timeLogged) || 0;
    });

    return Array.from(map.values()).sort((a, b) => b.assigned - a.assigned);
  }, [tasks]);

  const filteredRows = useMemo(() => {
    if (!searchQuery.trim()) return rows;
    const q = searchQuery.toLowerCase();
    return rows.filter((r) => r.name.toLowerCase().includes(q));
  }, [rows, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / ITEMS_PER_PAGE));
  const paginatedRows = filteredRows.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const handleExportExcel = () => {
    if (filteredRows.length === 0) return;
    const headers = ["Member", "Assigned", "Completed", "Story Points", "Est. Hours", "Logged Hours", "Completion %"];
    const csvRows = filteredRows.map((r) => {
      const pct = r.assigned > 0 ? Math.round((r.completed / r.assigned) * 100) : 0;
      return [r.name, r.assigned, r.completed, r.storyPoints, r.estimatedHours.toFixed(1), r.loggedHours.toFixed(1), `${pct}%`];
    });
    const csv = [headers, ...csvRows].map((row) => row.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `team_workload_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <TableCard>
      <div className="px-4 sm:px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">
          Team Workload
        </h3>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <SearchInput
            value={searchQuery}
            onChange={(val) => {
              setSearchQuery(val);
              setPage(1);
            }}
            placeholder="Search member..."
            className="w-full sm:w-56"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportExcel}
            icon={<Download className="w-3.5 h-3.5" />}
          >
            Excel
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            icon={<Printer className="w-3.5 h-3.5" />}
          >
            PDF
          </Button>
        </div>
      </div>
      <Table>
        <TableHeader>
          <tr>
            <TableHead>Member</TableHead>
            <TableHead className="text-right">Assigned</TableHead>
            <TableHead className="text-right">Completed</TableHead>
            <TableHead className="text-right">Story Points</TableHead>
            <TableHead className="text-right">Est. Hours</TableHead>
            <TableHead className="text-right">Logged Hours</TableHead>
            <TableHead className="w-40">Completion</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {paginatedRows.length === 0 ? (
            <TableEmpty colSpan={7} message="No tasks found for the selected timeframe." />
          ) : (
            paginatedRows.map((row) => {
              const pct = row.assigned > 0 ? Math.round((row.completed / row.assigned) * 100) : 0;
              return (
                <tr
                  key={row.id}
                  className="border-b border-gray-100 dark:border-gray-800 hover:bg-slate-50/60 dark:hover:bg-gray-800/40 text-xs"
                >
                  <td className="px-4 sm:px-6 py-3 font-semibold text-gray-800 dark:text-gray-200">
                    {row.name}
                  </td>
                  <td className="px-4 sm:px-6 py-3 text-right text-gray-700 dark:text-gray-300">
                    {row.assigned}
                  </td>
                  <td className="px-4 sm:px-6 py-3 text-right text-gray-700 dark:text-gray-300">
                    {row.completed}
                  </td>
                  <td className="px-4 sm:px-6 py-3 text-right text-gray-700 dark:text-gray-300">
                    {row.storyPoints}
                  </td>
                  <td className="px-4 sm:px-6 py-3 text-right text-gray-700 dark:text-gray-300">
                    {row.estimatedHours.toFixed(1)}h
                  </td>
                  <td className="px-4 sm:px-6 py-3 text-right font-semibold text-gray-800 dark:text-gray-200">
                    {row.loggedHours.toFixed(1)}h
                  </td>
                  <td className="px-4 sm:px-6 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-sky-600 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-gray-500 dark:text-gray-400 w-8 text-right">
                        {pct}%
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </TableBody>
      </Table>
      {totalPages > 1 && (
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      )}
    </TableCard>
  );
};
