import React from "react";

export interface TableCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const TableCard: React.FC<TableCardProps> = ({
  children,
  className = "",
  ...props
}) => (
  <div
    className={`bg-white dark:bg-gray-900 border border-slate-200/80 dark:border-gray-800 rounded-xl shadow-2xs overflow-hidden ${className}`}
    {...props}
  >
    {children}
  </div>
);
TableCard.displayName = "TableCard";

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  className?: string;
  wrapperClassName?: string;
}

export const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className = "", wrapperClassName = "", children, ...props }, ref) => (
    <div className={`overflow-x-auto scrollbar-thin ${wrapperClassName}`}>
      <table
        ref={ref}
        className={`w-full text-left border-collapse ${className}`}
        {...props}
      >
        {children}
      </table>
    </div>
  )
);
Table.displayName = "Table";

export const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className = "", ...props }, ref) => (
  <thead
    ref={ref}
    className={`border-b border-gray-100 dark:border-gray-800 text-[10px] sm:text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider bg-gray-50/60 dark:bg-gray-950/40 whitespace-nowrap ${className}`}
    {...props}
  />
));
TableHeader.displayName = "TableHeader";

export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className = "", ...props }, ref) => (
  <tbody
    ref={ref}
    className={`divide-y divide-gray-100 dark:divide-gray-800 text-[11px] sm:text-xs ${className}`}
    {...props}
  />
));
TableBody.displayName = "TableBody";

export const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className = "", ...props }, ref) => (
  <tr
    ref={ref}
    className={`hover:bg-gray-50/60 dark:hover:bg-gray-800/30 transition-colors whitespace-nowrap ${className}`}
    {...props}
  />
));
TableRow.displayName = "TableRow";

export const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className = "", ...props }, ref) => (
  <th
    ref={ref}
    className={`px-3 sm:px-5 py-3 font-bold ${className}`}
    {...props}
  />
));
TableHead.displayName = "TableHead";

export const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className = "", ...props }, ref) => (
  <td
    ref={ref}
    className={`px-3 sm:px-5 py-3.5 ${className}`}
    {...props}
  />
));
TableCell.displayName = "TableCell";

export interface TableEmptyProps {
  colSpan: number;
  message?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const TableEmpty: React.FC<TableEmptyProps> = ({
  colSpan,
  message = "No records found",
  icon,
  action,
  className = "",
}) => (
  <tr>
    <td colSpan={colSpan} className={`px-5 py-12 text-center ${className}`}>
      <div className="flex flex-col items-center justify-center gap-2">
        {icon && <div className="text-gray-400 dark:text-gray-500 mb-1">{icon}</div>}
        <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">{message}</p>
        {action && <div className="mt-2">{action}</div>}
      </div>
    </td>
  </tr>
);
TableEmpty.displayName = "TableEmpty";

import { Pagination } from "./Pagination";

export interface DataTableColumn<T> {
  key: string;
  header: React.ReactNode;
  align?: "left" | "right" | "center";
  className?: string;
  headerClassName?: string;
  render?: (row: T, index: number) => React.ReactNode;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  rowKey?: (row: T, index: number) => string;
  loading?: boolean;
  emptyMessage?: string;
  emptyIcon?: React.ReactNode;
  onRowClick?: (row: T) => void;
  header?: React.ReactNode;
  pagination?: {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
  };
  className?: string;
}

export function DataTable<T>({
  data,
  columns,
  rowKey,
  loading = false,
  emptyMessage = "No records found.",
  emptyIcon,
  onRowClick,
  header,
  pagination,
  className = "",
}: DataTableProps<T>) {
  const getAlignClass = (align?: "left" | "right" | "center") => {
    if (align === "right") return "text-right";
    if (align === "center") return "text-center";
    return "text-left";
  };

  return (
    <TableCard className={className}>
      {header}
      <Table>
        <TableHeader>
          <tr>
            {columns.map((col) => (
              <TableHead
                key={col.key}
                className={`${getAlignClass(col.align)} ${col.headerClassName || ""}`}
              >
                {col.header}
              </TableHead>
            ))}
          </tr>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="animate-pulse border-b border-gray-100 dark:border-gray-800">
                <td colSpan={columns.length} className="px-6 py-3.5">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                </td>
              </tr>
            ))
          ) : data.length === 0 ? (
            <TableEmpty colSpan={columns.length} icon={emptyIcon} message={emptyMessage} />
          ) : (
            data.map((row, idx) => {
              const key = rowKey
                ? rowKey(row, idx)
                : String((row as any)._id ?? (row as any).id ?? idx);
              return (
                <TableRow
                  key={key}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={onRowClick ? "cursor-pointer" : ""}
                >
                  {columns.map((col) => (
                    <TableCell
                      key={col.key}
                      className={`${getAlignClass(col.align)} ${col.className || ""}`}
                    >
                      {col.render ? col.render(row, idx) : ((row as any)[col.key] ?? "-")}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
      {pagination && pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={pagination.onPageChange}
        />
      )}
    </TableCard>
  );
}
