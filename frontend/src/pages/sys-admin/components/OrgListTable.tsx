import React from "react";
import {
  Power,
  Edit,
  Trash2,
  KeyRound,
  Eye,
  Download,
} from "lucide-react";
import { OrgListTableProps } from "../../../types";
import { ORG_TABLE_TEXTS } from "../../../constants/billingTexts";
import {
  FilterSelect,
  SearchInput,
  DataTable,
  DataTableColumn,
} from "../../../components/ui";

export const OrgListTable: React.FC<OrgListTableProps> = ({
  organizations,
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  currentPage,
  totalPages,
  totalCount,
  onPageChange,
  tableLoading,
  togglingStatus,
  onToggleActive,
  onEditClick,
  onDeleteClick,
  onResetPasswordClick,
  onInspectClick,
  onExportCSV,
}) => {

  return (
    <DataTable
      data={organizations}
      loading={tableLoading}
      emptyMessage={ORG_TABLE_TEXTS.EMPTY_MATCH_SUBTITLE}
      className="border-slate-200/80 dark:border-slate-800 transition-colors"
      pagination={{ currentPage, totalPages, onPageChange }}
      header={
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3.5 bg-white dark:bg-slate-900">
          <div>
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">
              {ORG_TABLE_TEXTS.DIRECTORY_TITLE}
            </h3>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              {ORG_TABLE_TEXTS.DIRECTORY_SUBTITLE}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <FilterSelect
              label={ORG_TABLE_TEXTS.FILTER_STATUS_LABEL}
              value={statusFilter}
              options={[
                { label: ORG_TABLE_TEXTS.FILTER_ALL_STATUS, value: "all" },
                { label: ORG_TABLE_TEXTS.FILTER_ACTIVE, value: "active" },
                { label: ORG_TABLE_TEXTS.FILTER_INACTIVE, value: "inactive" },
              ]}
              onChange={(val) => setStatusFilter(val as any)}
            />
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={ORG_TABLE_TEXTS.SEARCH_PLACEHOLDER}
              className="min-w-[190px] sm:min-w-[220px] flex-1 sm:flex-initial"
            />
            {onExportCSV && (
              <button
                onClick={onExportCSV}
                className="h-[38px] px-3 bg-white dark:bg-gray-950 border border-slate-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                title={ORG_TABLE_TEXTS.BTN_EXPORT_CSV}
              >
                <Download className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span className="hidden sm:inline">{ORG_TABLE_TEXTS.BTN_EXPORT_CSV}</span>
              </button>
            )}
          </div>
        </div>
      }
      columns={[
        {
          key: "name",
          header: ORG_TABLE_TEXTS.COL_ORGANIZATION,
          render: (org: any) => (
            <div
              onClick={() => onInspectClick?.(org)}
              className="flex items-center gap-2 sm:gap-2.5 cursor-pointer group"
              title={ORG_TABLE_TEXTS.TOOLTIP_INSPECT}
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-100 dark:border-sky-900 flex items-center justify-center font-bold text-xs text-sky-600 dark:text-sky-400 shrink-0 group-hover:scale-105 transition-transform">
                {org.name?.[0]?.toUpperCase() || "O"}
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-gray-100 text-xs sm:text-sm leading-tight group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                  {org.name}
                </p>
                {org.slug && <p className="text-[10px] text-gray-400 font-medium">/{org.slug}</p>}
              </div>
            </div>
          ),
        },
        {
          key: "admin",
          header: ORG_TABLE_TEXTS.COL_ADMIN,
          headerClassName: "hidden md:table-cell",
          className: "hidden md:table-cell",
          render: (org: any) => (
            <div>
              <p className="font-medium text-gray-800 dark:text-gray-200 text-xs sm:text-sm leading-tight">
                {org.admin?.name || ORG_TABLE_TEXTS.UNASSIGNED}
              </p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 font-mono">
                {org.admin?.email || "—"}
              </p>
            </div>
          ),
        },
        {
          key: "planName",
          header: ORG_TABLE_TEXTS.COL_PLAN,
          render: (org: any) => (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-bold bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-sky-800">
              {org.subscription?.planName || ORG_TABLE_TEXTS.DEFAULT_PLAN}
            </span>
          ),
        },
        {
          key: "billingCycle",
          header: ORG_TABLE_TEXTS.COL_PLAN_TYPE,
          headerClassName: "hidden sm:table-cell",
          className: "hidden sm:table-cell",
          render: (org: any) => (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 capitalize border border-gray-200/80 dark:border-gray-700">
              {org.subscription?.billingCycle || ORG_TABLE_TEXTS.DEFAULT_BILLING_CYCLE}
            </span>
          ),
        },
        {
          key: "isActive",
          header: ORG_TABLE_TEXTS.COL_STATUS,
          render: (org: any) =>
            org.isActive ? (
              <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {ORG_TABLE_TEXTS.BADGE_ACTIVE}
              </span>
            ) : (
              <div className="flex flex-col gap-0.5">
                <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 self-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  {ORG_TABLE_TEXTS.BADGE_INACTIVE}
                </span>
                {org.remark && (
                  <span
                    className="text-[10px] text-rose-600 dark:text-rose-400 italic truncate max-w-[150px] mt-0.5"
                    title={org.remark}
                  >
                    {org.remark}
                  </span>
                )}
              </div>
            ),
        },
        {
          key: "createdAt",
          header: ORG_TABLE_TEXTS.COL_CREATED,
          headerClassName: "hidden lg:table-cell",
          className: "hidden lg:table-cell text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap",
          render: (org: any) =>
            org.createdAt
              ? new Date(org.createdAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "—",
        },
        {
          key: "actions",
          header: ORG_TABLE_TEXTS.COL_ACTIONS,
          align: "right",
          render: (org: any) => (
            <div className="flex items-center justify-end gap-1">
              {onResetPasswordClick && (
                <button
                  onClick={() => onResetPasswordClick(org)}
                  className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-gray-800 rounded-lg transition-colors cursor-pointer"
                  title={ORG_TABLE_TEXTS.TOOLTIP_RESET_PASSWORD}
                  aria-label={ORG_TABLE_TEXTS.TOOLTIP_RESET_PASSWORD}
                >
                  <KeyRound className="w-4 h-4" />
                </button>
              )}
              {onInspectClick && (
                <button
                  onClick={() => onInspectClick(org)}
                  className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-gray-800 rounded-lg transition-colors cursor-pointer"
                  title={ORG_TABLE_TEXTS.TOOLTIP_INSPECT}
                  aria-label={ORG_TABLE_TEXTS.TOOLTIP_INSPECT}
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => onToggleActive(org)}
                disabled={togglingStatus}
                className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-gray-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                title={org.isActive ? ORG_TABLE_TEXTS.TOOLTIP_DEACTIVATE : ORG_TABLE_TEXTS.TOOLTIP_ACTIVATE}
                aria-label={org.isActive ? ORG_TABLE_TEXTS.TOOLTIP_DEACTIVATE : ORG_TABLE_TEXTS.TOOLTIP_ACTIVATE}
              >
                <Power className="w-4 h-4" />
              </button>
              <button
                onClick={() => onEditClick(org)}
                className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-gray-800 rounded-lg transition-colors cursor-pointer"
                title={ORG_TABLE_TEXTS.TOOLTIP_EDIT}
                aria-label={ORG_TABLE_TEXTS.TOOLTIP_EDIT}
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDeleteClick(org)}
                className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-gray-800 rounded-lg transition-colors cursor-pointer"
                title={ORG_TABLE_TEXTS.TOOLTIP_DELETE}
                aria-label={ORG_TABLE_TEXTS.TOOLTIP_DELETE}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ),
        },
      ] as DataTableColumn<any>[]}
    />
  );
};
