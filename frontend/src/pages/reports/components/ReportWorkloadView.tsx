import React, { useState, useEffect, useCallback } from "react";
import { Download, Printer } from "lucide-react";
import { toast } from "react-toastify";
import { IWorkloadRow } from "../../../types";
import { taskService } from "../../../services/taskService";
import { WORKLOAD_REPORT_TEXTS } from "../../../constants/uiTexts";
import { formatDateInput } from "../../../utils";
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

interface ReportWorkloadViewProps {
  timeframe: "all" | "30d" | "7d" | string;
}

const ITEMS_PER_PAGE = 10;

export const ReportWorkloadView: React.FC<ReportWorkloadViewProps> = ({ timeframe }) => {
  const [rows, setRows] = useState<IWorkloadRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const fetchWorkload = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        timeframe,
        page: String(page),
        limit: String(ITEMS_PER_PAGE),
      });
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());

      const res = await taskService.getWorkloadReport(params);
      if (res.success) {
        setRows(res.rows || []);
        setTotalPages(res.pagination?.totalPages || 1);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || WORKLOAD_REPORT_TEXTS.ERR_FETCH);
    } finally {
      setLoading(false);
    }
  }, [timeframe, page, debouncedSearch]);

  useEffect(() => {
    fetchWorkload();
  }, [fetchWorkload]);

  const handleExportExcel = async () => {
    try {
      const params = new URLSearchParams({ timeframe, page: "1", limit: "500" });
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
      const res = await taskService.getWorkloadReport(params);
      const exportRows: IWorkloadRow[] = res?.rows || [];
      if (exportRows.length === 0) return;

      const csvRows = exportRows.map((r) => {
        const pct = r.assigned > 0 ? Math.round((r.completed / r.assigned) * 100) : 0;
        return [
          r.name,
          r.assigned,
          r.completed,
          r.storyPoints,
          r.estimatedHours.toFixed(1),
          r.loggedHours.toFixed(1),
          `${pct}%`,
        ];
      });
      const csv = [WORKLOAD_REPORT_TEXTS.CSV_HEADERS, ...csvRows]
        .map((row) => row.map((c) => `"${c}"`).join(","))
        .join("\n");

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `team_workload_${formatDateInput(new Date())}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      toast.error(WORKLOAD_REPORT_TEXTS.ERR_FETCH);
    }
  };

  return (
    <TableCard>
      <div className="px-4 sm:px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">
          {WORKLOAD_REPORT_TEXTS.TITLE}
        </h3>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={WORKLOAD_REPORT_TEXTS.SEARCH_PLACEHOLDER}
            className="w-full sm:w-56"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportExcel}
            icon={<Download className="w-3.5 h-3.5" />}
          >
            {WORKLOAD_REPORT_TEXTS.BTN_EXCEL}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            icon={<Printer className="w-3.5 h-3.5" />}
          >
            {WORKLOAD_REPORT_TEXTS.BTN_PDF}
          </Button>
        </div>
      </div>

      <Table>
        <TableHeader>
          <tr>
            {WORKLOAD_REPORT_TEXTS.HEADERS.map((h, i) => (
              <TableHead key={h} className={i >= 1 && i <= 5 ? "text-right" : i === 6 ? "w-40" : ""}>
                {h}
              </TableHead>
            ))}
          </tr>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="animate-pulse border-b border-gray-100 dark:border-gray-800">
                <td colSpan={7} className="px-6 py-3.5">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                </td>
              </tr>
            ))
          ) : rows.length === 0 ? (
            <TableEmpty colSpan={7} message={WORKLOAD_REPORT_TEXTS.EMPTY_MESSAGE} />
          ) : (
            rows.map((row) => {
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
                        <div className="h-full bg-sky-600 rounded-full" style={{ width: `${pct}%` }} />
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
