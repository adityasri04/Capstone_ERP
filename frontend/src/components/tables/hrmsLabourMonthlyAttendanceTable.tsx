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

interface hrmsLabourMonthlyAttendanceTableProps<TData, TValue> {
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

export function hrmsLabourMonthlyAttendanceTable<TData extends MonthlyAttendance, TValue>({
  columns,
  data,
  isLoading = false,
  onAddItem,
  addText,
  searchPlaceholder,
  exportFileName,
}: hrmsLabourMonthlyAttendanceTableProps<TData, TValue>) {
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
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-5">
        <div className={HRMS_TOOLBAR_SHELL}>
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder={searchPlaceholder || "Search labour monthly"}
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

      <div className="overflow-x-auto">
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
                      className={cn("h-12 text-slate-500", meta?.headerClassName)}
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
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-slate-500">
                  Loading...
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"} className={HRMS_ROW_HOVER_CLASS}>
                  {row.getVisibleCells().map((cell, index) => {
                    const meta = cell.column.columnDef.meta as ColumnMeta | undefined;
                    const isLastCell = index === row.getVisibleCells().length - 1;
                    return (
                      <TableCell
                        key={cell.id}
                        className={cn(isLastCell ? "cursor-default" : "cursor-pointer", meta?.cellClassName)}
                        onClick={() => {
                          if (!isLastCell) {
                            const id = (row.original as any).id;
                            const monthYear = (row.original as any).month_year || new Date().toISOString().slice(0, 7);
                            navigate(`/hrms/attendance-tracking/monthly-attendance/labour/information/${id}?month=${monthYear}`);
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

      <div className="px-6 py-4">
        <DataTablePagination table={table} />
      </div>
    </div>
  );
}



