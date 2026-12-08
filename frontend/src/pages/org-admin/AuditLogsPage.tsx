import React, { useState, useEffect, useCallback } from "react";
import { Download, Printer, ShieldAlert, Calendar, Search } from "lucide-react";
import { toast } from "react-toastify";
import { roleService } from "../../services/roleService";
import { useAuth } from "../../context/AuthContext";
import { hasPermission } from "../../utils/permissions";
import { IAuditLog } from "../../types";
import { AUDIT_TYPES, AUDIT_LOGS_TEXTS } from "../../constants/uiTexts";
import { formatDateInput } from "../../utils";
import {
  TableCard,
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableEmpty,
  Button,
  Pagination,
} from "../../components/ui";

export const AuditLogsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const canExport = hasPermission(currentUser, "auditLogs", "export");

  const today = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(today.getDate() - 30);

  const [auditType, setAuditType] = useState("all");
  const [startDate, setStartDate] = useState(formatDateInput(thirtyDaysAgo));
  const [endDate, setEndDate] = useState(formatDateInput(today));
  const [searchQuery, setSearchQuery] = useState("");
  const [logs, setLogs] = useState<IAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const filteredLogs = logs.filter((log) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (log.actor?.name || "").toLowerCase().includes(q) ||
      (log.targetName || "").toLowerCase().includes(q) ||
      (log.details || "").toLowerCase().includes(q) ||
      (log.action || "").toLowerCase().includes(q)
    );
  });

  const fetchLogs = useCallback(async () => {
    if (startDate && endDate) {
      const diffDays =
        (new Date(endDate).getTime() - new Date(startDate).getTime()) /
        (1000 * 60 * 60 * 24);
      if (diffDays < 0) {
        toast.error(AUDIT_LOGS_TEXTS.ERR_DATE_ORDER);
        return;
      }
      if (diffDays > 31) {
        toast.error(AUDIT_LOGS_TEXTS.ERR_DATE_MAX_RANGE);
        return;
      }
    }

    setLoading(true);
    try {
      const res = await roleService.getAuditLogs({
        auditType,
        startDate,
        endDate,
        page,
        limit: 15,
      });
      if (res.success) {
        setLogs(res.logs || []);
        setTotalPages(res.pagination?.totalPages || 1);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || AUDIT_LOGS_TEXTS.ERR_FETCH_FAILED);
    } finally {
      setLoading(false);
    }
  }, [auditType, startDate, endDate, page]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleExportExcel = () => {
    if (logs.length === 0) {
      toast.info(AUDIT_LOGS_TEXTS.INFO_NO_LOGS_EXPORT);
      return;
    }
    const headers = AUDIT_LOGS_TEXTS.CSV_HEADERS;
    const rows = logs.map((log) => [
      new Date(log.createdAt).toLocaleString(),
      log.actor?.name || "Admin",
      log.actor?.email || "",
      log.action,
      log.targetName || "",
      (log.details || "").replace(/"/g, '""'),
    ]);
    const csvContent =
      [headers, ...rows]
        .map((row) => row.map((cell) => `"${cell}"`).join(","))
        .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `audit_logs_${startDate}_to_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div className="w-full space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sky-100/50 dark:border-gray-800 pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
            {AUDIT_LOGS_TEXTS.TITLE}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {AUDIT_LOGS_TEXTS.SUBTITLE}
          </p>
        </div>

        {canExport && (
          <div className="flex items-center gap-2 print:hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportExcel}
              icon={<Download className="w-3.5 h-3.5" />}
            >
              {AUDIT_LOGS_TEXTS.EXPORT_EXCEL}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPDF}
              icon={<Printer className="w-3.5 h-3.5" />}
            >
              {AUDIT_LOGS_TEXTS.EXPORT_PDF}
            </Button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 flex flex-wrap items-end gap-4 print:hidden">
        <div className="flex flex-col gap-1 min-w-[180px]">
          <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Audit Type
          </label>
          <select
            value={auditType}
            onChange={(e) => setAuditType(e.target.value)}
            className="text-xs font-semibold bg-white dark:bg-gray-950 text-gray-700 dark:text-gray-200 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-1 focus:ring-sky-500"
          >
            {AUDIT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1">
            <Calendar className="w-3 h-3" /> From Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="text-xs font-semibold bg-white dark:bg-gray-950 text-gray-700 dark:text-gray-200 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1">
            <Calendar className="w-3 h-3" /> To Date
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="text-xs font-semibold bg-white dark:bg-gray-950 text-gray-700 dark:text-gray-200 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
        </div>

        <div className="flex flex-col gap-1 flex-1 min-w-[200px]">
          <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1">
            <Search className="w-3 h-3" /> Search
          </label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by actor, target, or details..."
            className="text-xs font-semibold bg-white dark:bg-gray-950 text-gray-700 dark:text-gray-200 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
        </div>
      </div>

      {/* Table */}
      <TableCard>
        <Table>
          <TableHeader>
            <tr>
              <TableHead>{AUDIT_LOGS_TEXTS.COL_DATE_TIME}</TableHead>
              <TableHead>{AUDIT_LOGS_TEXTS.COL_ACTOR}</TableHead>
              <TableHead>{AUDIT_LOGS_TEXTS.COL_AUDIT_TYPE}</TableHead>
              <TableHead>{AUDIT_LOGS_TEXTS.COL_TARGET}</TableHead>
              <TableHead>{AUDIT_LOGS_TEXTS.COL_DETAILS}</TableHead>
            </tr>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse border-b border-gray-100 dark:border-gray-800">
                  <td colSpan={5} className="px-6 py-4">
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                  </td>
                </tr>
              ))
            ) : filteredLogs.length === 0 ? (
              <TableEmpty
                colSpan={5}
                icon={<ShieldAlert className="w-8 h-8 text-gray-400" />}
                message={AUDIT_LOGS_TEXTS.EMPTY_MESSAGE}
              />
            ) : (
              filteredLogs.map((log) => (
                <tr
                  key={log._id}
                  className="border-b border-gray-100 dark:border-gray-800 hover:bg-slate-50/60 dark:hover:bg-gray-800/40"
                >
                  <td className="px-4 sm:px-6 py-3 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 sm:px-6 py-3 text-xs font-semibold text-gray-800 dark:text-gray-200">
                    {log.actor?.name || "Admin"}
                  </td>
                  <td className="px-4 sm:px-6 py-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 px-2 py-0.5 rounded">
                      {log.action.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-3 text-xs text-gray-700 dark:text-gray-300">
                    {log.targetName || "-"}
                  </td>
                  <td className="px-4 sm:px-6 py-3 text-xs text-gray-600 dark:text-gray-400">
                    {log.details || "-"}
                  </td>
                </tr>
              ))
            )}
          </TableBody>
        </Table>
        {totalPages > 1 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}
      </TableCard>
    </div>
  );
};
