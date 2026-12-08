import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { BarChart2, RefreshCw, Layers, Clock } from "lucide-react";
import { DashboardContext, ITask } from "../../types";
import { taskService } from "../../services/taskService";
import { useAuth } from "../../context/AuthContext";
import { hasPermission } from "../../utils/permissions";
import {
  calculateReportKPIs,
  getWorkItemsByStatus,
  getWorkItemsByType,
  getWorkItemsByAssignee,
  getLeadTimeData,
  getCycleTimeData,
  getCompletionTrendData,
  getCreationTrendData,
} from "./utils/reportCalculations";
import { ReportSummaryKPIs } from "./components/ReportSummaryKPIs";
import { ReportDonutBreakdowns } from "./components/ReportDonutBreakdowns";
import { ReportTrendsSection } from "./components/ReportTrendsSection";
import { ReportWorkItemTable } from "./components/ReportWorkItemTable";
import { ReportWorkItemDrawer } from "./components/ReportWorkItemDrawer";
import { ReportTimeTrackingView } from "./components/ReportTimeTrackingView";
import { ReportWorkloadView } from "./components/ReportWorkloadView";
import { ReportVelocityView } from "./components/ReportVelocityView";

export const ReportsPage: React.FC = () => {
  const { tasks, refreshTasks, loading } = useOutletContext<DashboardContext>();
  const navigate = useNavigate();

  const [timeframe, setTimeframe] = useState<"all" | "30d" | "7d">("all");
  const [activeReportTab, setActiveReportTab] = useState<"metrics" | "timetracking" | "workload" | "velocity">("metrics");
  const [reportTasks, setReportTasks] = useState<ITask[]>([]);
  const [loadingReport, setLoadingReport] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { currentUser } = useAuth();
  const canViewTimeTracking = hasPermission(currentUser, "timeTracking", "viewOwn");
  const canViewWorkload = hasPermission(currentUser, "workload", "view");
  const canViewVelocity = hasPermission(currentUser, "velocity", "view");

  const totalOrgWorkLogs = useMemo(
    () => reportTasks.reduce((sum, t) => sum + (t.workLogs?.length || 0), 0),
    [reportTasks]
  );

  // Drawer state for drilldowns
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState("View work items");
  const [drawerSubtitle, setDrawerSubtitle] = useState("");
  const [drawerTasks, setDrawerTasks] = useState<ITask[]>([]);

  // Fetch filtered report tasks directly from backend API
  const fetchBackendReportTasks = useCallback(async (selectedTimeframe: "all" | "30d" | "7d") => {
    setLoadingReport(true);
    try {
      const params = new URLSearchParams();
      if (selectedTimeframe !== "all") {
        params.append("timeframe", selectedTimeframe);
      }
      const data = await taskService.getTasks(params);
      if (data?.success && Array.isArray(data?.tasks)) {
        setReportTasks(data.tasks);
      } else if (Array.isArray(data)) {
        setReportTasks(data);
      } else {
        setReportTasks([]);
      }
    } catch (err) {
      console.error("Failed to fetch report tasks from backend:", err);
    } finally {
      setLoadingReport(false);
    }
  }, []);

  useEffect(() => {
    fetchBackendReportTasks(timeframe);
  }, [timeframe, fetchBackendReportTasks]);

  // Calculated Metrics from backend-filtered reportTasks
  const kpis = useMemo(() => calculateReportKPIs(reportTasks, timeframe), [reportTasks, timeframe]);
  const statusDonut = useMemo(() => getWorkItemsByStatus(reportTasks), [reportTasks]);
  const typeDonut = useMemo(() => getWorkItemsByType(reportTasks), [reportTasks]);
  const assigneeDonut = useMemo(() => getWorkItemsByAssignee(reportTasks), [reportTasks]);
  const leadTimeData = useMemo(() => getLeadTimeData(reportTasks), [reportTasks]);
  const cycleTimeData = useMemo(() => getCycleTimeData(reportTasks), [reportTasks]);
  const completionTrendData = useMemo(
    () => getCompletionTrendData(reportTasks, timeframe),
    [reportTasks, timeframe]
  );
  const creationTrendData = useMemo(
    () => getCreationTrendData(reportTasks, timeframe),
    [reportTasks, timeframe]
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([fetchBackendReportTasks(timeframe), refreshTasks()]);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // KPI card click handler
  const handleKPIClick = (type: string) => {
    let matching: ITask[] = [];
    let title = "";

    if (type === "completed") {
      title = `Resolved Issues (${timeframe === "all" ? "All Time" : timeframe === "30d" ? "Last 30 Days" : "Last 7 Days"})`;
      matching = reportTasks.filter((t) => {
        const isDone =
          t.status === "Done" ||
          t.completed === true ||
          t.completed === "Yes" ||
          (t.status || "").toLowerCase() === "done" ||
          (t.status || "").toLowerCase() === "closed";
        return isDone;
      });
    } else if (type === "inProgress" || type === "open") {
      title = `In Progress / Active Issues`;
      matching = reportTasks.filter((t) => {
        const isDone =
          t.status === "Done" ||
          t.completed === true ||
          t.completed === "Yes" ||
          (t.status || "").toLowerCase() === "done" ||
          (t.status || "").toLowerCase() === "closed";
        return !isDone;
      });
    } else if (type === "created") {
      title = `Created Issues (${timeframe === "all" ? "All Time" : timeframe === "30d" ? "Last 30 Days" : "Last 7 Days"})`;
      matching = reportTasks;
    } else if (type === "due") {
      title =
        timeframe === "all"
          ? "Due & Open Issues"
          : `Due in ${kpis.periodLabel.replace("the last", "the next")}`;
      matching = reportTasks.filter((t) => {
        const isDone =
          t.status === "Done" ||
          t.completed === true ||
          (t.status || "").toLowerCase() === "done";
        return Boolean(t.dueDate) && !isDone;
      });
    }

    setDrawerTitle("View work items");
    setDrawerSubtitle(title);
    setDrawerTasks(matching);
    setDrawerOpen(true);
  };

  // Donut slice click handler
  const handleSliceClick = (category: "status" | "type" | "assignee", value: string) => {
    let matching: ITask[] = [];

    if (category === "status") {
      matching = reportTasks.filter(
        (t) => (t.status || (t.completed ? "Done" : "To Do")).toLowerCase() === value.toLowerCase()
      );
    } else if (category === "type") {
      matching = reportTasks.filter(
        (t) => (t.issueType || "Task").toLowerCase() === value.toLowerCase()
      );
    } else if (category === "assignee") {
      matching = reportTasks.filter((t) => {
        const name =
          typeof t.assignee === "object" && t.assignee?.name
            ? t.assignee.name
            : "Unassigned";
        return name.toLowerCase() === value.toLowerCase();
      });
    }

    setDrawerTitle("View work items");
    setDrawerSubtitle(`Filtered by ${category}: ${value}`);
    setDrawerTasks(matching);
    setDrawerOpen(true);
  };

  if ((loading || loadingReport) && reportTasks.length === 0) {
    return (
      <div className="w-full space-y-6 pb-12 font-sans select-none animate-pulse">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200 dark:border-gray-800">
          <div className="space-y-1.5">
            <div className="h-7 w-32 rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-64 rounded bg-slate-100 dark:bg-slate-800/60" />
          </div>
          <div className="h-9 w-44 rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="p-4 rounded-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-2xs space-y-2"
            >
              <div className="h-3.5 w-24 rounded bg-slate-100 dark:bg-slate-800" />
              <div className="h-7 w-16 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-5 rounded-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-2xs space-y-4"
            >
              <div className="h-5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="w-36 h-36 rounded-full bg-slate-100 dark:bg-slate-800 mx-auto" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 pb-12 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100">
            Reports
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Project insights and performance metrics.
          </p>
        </div>

        {/* Timeframe selector & Refresh */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Timeframe pills */}
          <div className="flex items-center p-1 rounded-lg bg-gray-100 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 text-xs">
            {(["all", "30d", "7d"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={`px-2.5 py-1 rounded-md font-medium capitalize transition-colors cursor-pointer ${timeframe === t
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-xs"
                  : "text-gray-500 hover:text-gray-900 dark:hover:text-gray-200"
                  }`}
              >
                {t === "all" ? "All Time" : `Last ${t.replace("d", " days")}`}
              </button>
            ))}
          </div>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors cursor-pointer"
            title="Refresh reports data"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-sky-500" : ""}`} />
          </button>
        </div>
      </div>

      {/* Tab Navigation for Reports vs Time Tracking */}
      <div className="flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-1">
        <button
          type="button"
          onClick={() => setActiveReportTab("metrics")}
          className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold transition-all relative cursor-pointer ${activeReportTab === "metrics"
            ? "text-sky-600 dark:text-sky-400 after:absolute after:bottom-[-5px] after:left-0 after:right-0 after:h-0.5 after:bg-sky-500"
            : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            }`}
        >
          <BarChart2 className="w-3.5 h-3.5" />
          Overview
        </button>

        {canViewTimeTracking && (
          <button
            type="button"
            onClick={() => setActiveReportTab("timetracking")}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold transition-all relative cursor-pointer ${
              activeReportTab === "timetracking"
                ? "text-sky-600 dark:text-sky-400 after:absolute after:bottom-[-5px] after:left-0 after:right-0 after:h-0.5 after:bg-sky-500"
                : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Time Tracking
          </button>
        )}

        {canViewWorkload && (
          <button
            type="button"
            onClick={() => setActiveReportTab("workload")}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold transition-all relative cursor-pointer ${
              activeReportTab === "workload"
                ? "text-sky-600 dark:text-sky-400 after:absolute after:bottom-[-5px] after:left-0 after:right-0 after:h-0.5 after:bg-sky-500"
                : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            }`}
          >
            Workload
          </button>
        )}

        {canViewVelocity && (
          <button
            type="button"
            onClick={() => setActiveReportTab("velocity")}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold transition-all relative cursor-pointer ${
              activeReportTab === "velocity"
                ? "text-sky-600 dark:text-sky-400 after:absolute after:bottom-[-5px] after:left-0 after:right-0 after:h-0.5 after:bg-sky-500"
                : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            }`}
          >
            Velocity
          </button>
        )}
      </div>

      {activeReportTab === "metrics" ? (
        <>
          {/* 1. Top 4 7-Day KPI Cards */}
          <ReportSummaryKPIs kpis={kpis} onFilterClick={handleKPIClick} />

          {/* 2. Donut Breakdown Charts (Status, Type, Assignee) */}
          <ReportDonutBreakdowns
            statusData={statusDonut}
            typeData={typeDonut}
            assigneeData={assigneeDonut}
            totalTasks={reportTasks.length}
            onSliceClick={handleSliceClick}
          />

          {/* 3. Trends & Agile Performance Section */}
          <ReportTrendsSection
            leadTimeData={leadTimeData}
            completionTrendData={completionTrendData}
            cycleTimeData={cycleTimeData}
            creationTrendData={creationTrendData}
          />

          {/* 4. Tabular Work Item Details with CSV Export & Search */}
          <ReportWorkItemTable
            tasks={reportTasks}
            loading={loadingReport}
            onSelectTask={(task) => navigate(`/task/${task._id}`)}
          />
        </>
      ) : activeReportTab === "workload" && canViewWorkload ? (
        <ReportWorkloadView timeframe={timeframe} />
      ) : activeReportTab === "velocity" && canViewVelocity ? (
        <ReportVelocityView timeframe={timeframe} />
      ) : (
        <ReportTimeTrackingView
          timeframe={timeframe}
          currentUser={currentUser}
        />
      )}

      {/* 5. View Work Items Side Drawer */}
      <ReportWorkItemDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={drawerTitle}
        subtitle={drawerSubtitle}
        tasks={drawerTasks}
      />
    </div>
  );
};

export default ReportsPage;
