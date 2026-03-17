import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CirclePlus, Download, Search } from "lucide-react";
import { DataTablePagination } from "../ui/table-pagination";
import { cn } from "@/lib/utils";
import {
  HRMS_CTA_GREEN,
  HRMS_CTA_PRIMARY,
  HRMS_ROW_HOVER_CLASS,
  HRMS_SEARCH_INPUT,
  HRMS_TABLE_HEADER_CLASS,
  HRMS_TOOLBAR_SHELL,
} from "@/components/hrms/tableStyles";

import { CSVLink } from "react-csv";
import { Data } from "react-csv/lib/core";
import { formatDate } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { MonthlyAttendance } from "@/types/hrms";

interface hrmsMonthlyAttendanceTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  onAddItem?: () => void;
  addText?: string;
  searchPlaceholder?: string;
  exportFileName?: string;
}

type ColumnMeta = {
  headerClassName?: string;
  cellClassName?: string;
};

export function hrmsMonthlyAttendanceTable<TData extends MonthlyAttendance, TValue>({
  columns,
  data,
  isLoading = false,
  onAddItem,
  addText,
  searchPlaceholder,
  exportFileName,
}: hrmsMonthlyAttendanceTableProps<TData, TValue>) {
  const table = useReactTable({
    columns,
    data,
    enableSorting: true,
    enableMultiRowSelection: false,
    enableRowSelection: true,
    enableFilters: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const navigate = useNavigate();

  function filterCsvData(data: any[]) {
    const filteredData = data.map((row) => {
      const filtered = Object.fromEntries(
        Object.entries(row).filter(([_key, value]) => {
          if (typeof value == "string" && value?.match("^[^-]+-[^-]+-[^-]+-[^-]+-[^-]+$")) {
            return false;
          }
          return true;
        }),
      );
      return filtered;
    });

    return filteredData.map((row) => {
      const filtered = Object.fromEntries(
        Object.entries(row).map(([key, value]) => {
          if (
            typeof value == "string" &&
            value?.match(
              "^(-?(?:[1-9][0-9]*)?[0-9]{4})-(1[0-2]|0[1-9])-(3[01]|0[1-9]|[12][0-9])T(2[0-3]|[01][0-9]):([0-5][0-9]):([0-5][0-9])(.[0-9]+)?(Z)?$",
            )
          ) {
            return [key, formatDate(value as string)];
          }
          return [key, value];
        }),
      );
      return filtered;
    });
  }

  const csvFileName = exportFileName || "hrms-export.csv";

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#e1e8ff] bg-gradient-to-b from-[#f9faff] via-white to-[#f2f6ff] shadow-[0_40px_80px_-45px_rgba(70,92,255,0.55)]">
      <div className="pointer-events-none absolute -right-24 -top-24 h-52 w-52 rounded-full bg-[#e4eaff]/70 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -left-20 -bottom-24 h-48 w-48 rounded-full bg-[#e6f8ff]/80 blur-3xl" aria-hidden />

      <div className="relative border-b border-white/70 bg-gradient-to-r from-[#eef3ff]/85 via-white to-[#eef3ff]/85 px-7 py-6 backdrop-blur-sm">
        <div className={HRMS_TOOLBAR_SHELL}>
          <div className="relative flex-1 min-w-[240px]">
            <Search
              className="pointer-events-none absolute left-[14px] top-1/2 h-4 w-4 -translate-y-1/2 text-[#7c8acb]"
              strokeWidth={1.75}
            />
            <Input
              placeholder={searchPlaceholder || "Search monthly attendance"}
              containerClassName=""
              className={HRMS_SEARCH_INPUT}
              onChange={(e) => table.setGlobalFilter(e.target.value)}
            />
          </div>

          <CSVLink data={filterCsvData(data as Data)} filename={csvFileName} className="flex">
            <Button variant={"outline"} className={HRMS_CTA_GREEN}>
              <Download size={16} strokeWidth={1.75} />
              Export
            </Button>
          </CSVLink>

          {onAddItem && (
            <Button
              variant={"outline"}
              className={HRMS_CTA_PRIMARY}
              onClick={onAddItem}
            >
              <CirclePlus size={16} strokeWidth={1.75} />
              {addText || "New"}
            </Button>
          )}
        </div>
      </div>

      <div className="relative overflow-x-auto">
        <Table>
          <TableHeader className={HRMS_TABLE_HEADER_CLASS}>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const meta = header.column.columnDef.meta as ColumnMeta | undefined;
                  return (
                    <TableHead
                      key={header.id}
                      style={{ width: header.column.getSize() }}
                      className={cn("h-14 text-[13px] font-semibold text-slate-600", meta?.headerClassName)}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className="bg-transparent">
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-slate-500">
                  Loading...
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className={cn(
                    HRMS_ROW_HOVER_CLASS,
                    row.index % 2 === 0 ? "bg-white" : "bg-[#f7f8ff]",
                    "text-slate-600",
                  )}
                >
                  {row.getVisibleCells().map((cell, index) => {
                    const meta = cell.column.columnDef.meta as ColumnMeta | undefined;
                    const isLastCell = index === row.getVisibleCells().length - 1;
                    return (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          "text-sm",
                          isLastCell ? "cursor-default" : "cursor-pointer",
                          meta?.cellClassName,
                        )}
                        onClick={() => {
                          if (!isLastCell) {
                            const original = row.original as any;
                            const id = original.id;
                            navigate(`/hrms/attendance-tracking/monthly-attendance/information/${id}`, {
                              state: { row: original },
                            });
                          }
                        }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-slate-500">
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="border-t border-white/70 bg-white/80 px-7 py-5 backdrop-blur-sm">
        <DataTablePagination table={table} />
      </div>
    </div>
  );
}



