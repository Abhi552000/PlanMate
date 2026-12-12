import React, { useState, useEffect, useCallback } from "react";
import { Download, Printer } from "lucide-react";
import { toast } from "react-toastify";
import { IVelocityRow, ReportVelocityViewProps } from "../../../types";
import { taskService } from "../../../services/taskService";
import { VELOCITY_REPORT_TEXTS } from "../../../constants/uiTexts";
import { formatDateInput } from "../../../utils";
import {
  DataTable,
  DataTableColumn,
  SearchInput,
  FilterSelect,
  Button,
} from "../../../components/ui";

const ITEMS_PER_PAGE = 10;

export const ReportVelocityView: React.FC<ReportVelocityViewProps> = ({ timeframe }) => {
  const [rows, setRows] = useState<IVelocityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const fetchVelocity = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        timeframe,
        status: statusFilter,
        page: String(page),
        limit: String(ITEMS_PER_PAGE),
      });
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());

      const res = await taskService.getVelocityReport(params);
      if (res.success) {
        setRows(res.rows || []);
        setTotalPages(res.pagination?.totalPages || 1);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || VELOCITY_REPORT_TEXTS.ERR_FETCH);
    } finally {
      setLoading(false);
    }
  }, [timeframe, statusFilter, page, debouncedSearch]);

  useEffect(() => {
    fetchVelocity();
  }, [fetchVelocity]);

  const handleExportExcel = async () => {
    try {
      const params = new URLSearchParams({
        timeframe,
        status: statusFilter,
        page: "1",
        limit: "500",
      });
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());

      const res = await taskService.getVelocityReport(params);
      const exportRows: IVelocityRow[] = res?.rows || [];
      if (exportRows.length === 0) return;

      const csvRows = exportRows.map((r) => {
        const pct =
          r.plannedPoints > 0 ? Math.round((r.completedPoints / r.plannedPoints) * 100) : 0;
        return [
          r.name,
          r.status,
          r.totalTasks,
          r.completedTasks,
          r.plannedPoints,
          r.completedPoints,
          `${pct}%`,
        ];
      });
      const csv = [VELOCITY_REPORT_TEXTS.HEADERS, ...csvRows]
        .map((row) => row.map((c) => `"${c}"`).join(","))
        .join("\n");

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sprint_velocity_${formatDateInput(new Date())}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      toast.error(VELOCITY_REPORT_TEXTS.ERR_FETCH);
    }
  };

  const columns: DataTableColumn<IVelocityRow>[] = [
    {
      key: "name",
      header: VELOCITY_REPORT_TEXTS.HEADERS[0],
      className: "font-semibold text-gray-800 dark:text-gray-200",
    },
    {
      key: "status",
      header: VELOCITY_REPORT_TEXTS.HEADERS[1],
      render: (r) => (
        <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 px-2 py-0.5 rounded">
          {r.status}
        </span>
      ),
    },
    { key: "totalTasks", header: VELOCITY_REPORT_TEXTS.HEADERS[2], align: "right" },
    { key: "completedTasks", header: VELOCITY_REPORT_TEXTS.HEADERS[3], align: "right" },
    { key: "plannedPoints", header: VELOCITY_REPORT_TEXTS.HEADERS[4], align: "right" },
    {
      key: "completedPoints",
      header: VELOCITY_REPORT_TEXTS.HEADERS[5],
      align: "right",
      className: "font-semibold text-gray-800 dark:text-gray-200",
    },
    {
      key: "velocity",
      header: VELOCITY_REPORT_TEXTS.HEADERS[6],
      headerClassName: "w-40",
      render: (r) => {
        const pct =
          r.plannedPoints > 0 ? Math.round((r.completedPoints / r.plannedPoints) * 100) : 0;
        return (
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full bg-sky-600 rounded-full" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 w-8 text-right">
              {pct}%
            </span>
          </div>
        );
      },
    },
  ];

  const headerBar = (
    <div className="px-4 sm:px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">
        {VELOCITY_REPORT_TEXTS.TITLE}
      </h3>
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <FilterSelect
          value={statusFilter}
          onChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
          options={VELOCITY_REPORT_TEXTS.STATUS_OPTIONS}
        />
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={VELOCITY_REPORT_TEXTS.SEARCH_PLACEHOLDER}
          className="w-full sm:w-48"
        />
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportExcel}
          icon={<Download className="w-3.5 h-3.5" />}
        >
          {VELOCITY_REPORT_TEXTS.BTN_EXCEL}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => window.print()}
          icon={<Printer className="w-3.5 h-3.5" />}
        >
          {VELOCITY_REPORT_TEXTS.BTN_PDF}
        </Button>
      </div>
    </div>
  );

  return (
    <DataTable
      data={rows}
      columns={columns}
      loading={loading}
      header={headerBar}
      emptyMessage={VELOCITY_REPORT_TEXTS.EMPTY_MESSAGE}
      pagination={{ currentPage: page, totalPages, onPageChange: setPage }}
    />
  );
};
