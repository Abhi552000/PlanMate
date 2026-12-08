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
  FilterSelect,
  Pagination,
  Button,
} from "../../../components/ui";

const ITEMS_PER_PAGE = 10;

interface ReportVelocityViewProps {
  tasks: ITask[];
}

interface SprintVelocityRow {
  id: string;
  name: string;
  status: string;
  totalTasks: number;
  completedTasks: number;
  plannedPoints: number;
  completedPoints: number;
}

export const ReportVelocityView: React.FC<ReportVelocityViewProps> = ({ tasks }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const rows = useMemo<SprintVelocityRow[]>(() => {
    const map = new Map<string, SprintVelocityRow>();

    tasks.forEach((t: any) => {
      const sprintObj = typeof t.sprint === "object" && t.sprint !== null ? t.sprint : null;
      const id = sprintObj?._id || (typeof t.sprint === "string" ? t.sprint : "backlog");
      const name = sprintObj?.name || (id === "backlog" ? "Backlog" : "Sprint");
      const status = sprintObj?.status || (id === "backlog" ? "backlog" : "planned");

      if (!map.has(id)) {
        map.set(id, {
          id,
          name,
          status,
          totalTasks: 0,
          completedTasks: 0,
          plannedPoints: 0,
          completedPoints: 0,
        });
      }

      const entry = map.get(id)!;
      const pts = Number(t.storyPoints) || 0;
      entry.totalTasks += 1;
      entry.plannedPoints += pts;
      if (t.completed || t.status === "Done") {
        entry.completedTasks += 1;
        entry.completedPoints += pts;
      }
    });

    return Array.from(map.values());
  }, [tasks]);

  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (searchQuery.trim() && !r.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [rows, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / ITEMS_PER_PAGE));
  const paginatedRows = filteredRows.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const handleExportExcel = () => {
    if (filteredRows.length === 0) return;
    const headers = ["Sprint", "Status", "Tasks", "Completed", "Planned Points", "Completed Points", "Velocity %"];
    const csvRows = filteredRows.map((r) => {
      const pct = r.plannedPoints > 0 ? Math.round((r.completedPoints / r.plannedPoints) * 100) : 0;
      return [r.name, r.status, r.totalTasks, r.completedTasks, r.plannedPoints, r.completedPoints, `${pct}%`];
    });
    const csv = [headers, ...csvRows].map((row) => row.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sprint_velocity_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <TableCard>
      <div className="px-4 sm:px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">
          Sprint Velocity
        </h3>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <FilterSelect
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            options={[
              { label: "All Statuses", value: "all" },
              { label: "Active", value: "active" },
              { label: "Completed", value: "completed" },
              { label: "Planned", value: "planned" },
              { label: "Backlog", value: "backlog" },
            ]}
          />
          <SearchInput
            value={searchQuery}
            onChange={(val) => {
              setSearchQuery(val);
              setPage(1);
            }}
            placeholder="Search sprint..."
            className="w-full sm:w-48"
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
            <TableHead>Sprint</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Tasks</TableHead>
            <TableHead className="text-right">Completed</TableHead>
            <TableHead className="text-right">Planned Points</TableHead>
            <TableHead className="text-right">Completed Points</TableHead>
            <TableHead className="w-40">Velocity %</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {paginatedRows.length === 0 ? (
            <TableEmpty colSpan={7} message="No sprint data found for the selected timeframe." />
          ) : (
            paginatedRows.map((row) => {
              const pct =
                row.plannedPoints > 0
                  ? Math.round((row.completedPoints / row.plannedPoints) * 100)
                  : 0;
              return (
                <tr
                  key={row.id}
                  className="border-b border-gray-100 dark:border-gray-800 hover:bg-slate-50/60 dark:hover:bg-gray-800/40 text-xs"
                >
                  <td className="px-4 sm:px-6 py-3 font-semibold text-gray-800 dark:text-gray-200">
                    {row.name}
                  </td>
                  <td className="px-4 sm:px-6 py-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 px-2 py-0.5 rounded">
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-3 text-right text-gray-700 dark:text-gray-300">
                    {row.totalTasks}
                  </td>
                  <td className="px-4 sm:px-6 py-3 text-right text-gray-700 dark:text-gray-300">
                    {row.completedTasks}
                  </td>
                  <td className="px-4 sm:px-6 py-3 text-right text-gray-700 dark:text-gray-300">
                    {row.plannedPoints}
                  </td>
                  <td className="px-4 sm:px-6 py-3 text-right font-semibold text-gray-800 dark:text-gray-200">
                    {row.completedPoints}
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
