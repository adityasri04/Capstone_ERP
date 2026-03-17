import {
  ColumnDef,
  Table as TableType,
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
import { CirclePlus, Download } from "lucide-react";
import { DataTablePagination } from "../ui/table-pagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { CSVLink } from "react-csv";
import { Data } from "react-csv/lib/core";
import { formatDate } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { PackingMaterial } from "@/types/paking_material";

interface PackingMaterialTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  onAddItem?: () => void;
  addText?: string;
}

export function PackingMaterialTable<TData extends PackingMaterial, TValue>({
  columns,
  data,
  isLoading = false,
  onAddItem,
  addText,
}: PackingMaterialTableProps<TData, TValue>) {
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

  return (
    <div className="space-y-6">
      {/* Search and Actions Bar */}
      <div className="bg-gradient-to-r from-gray-50 to-amber-50 p-4 rounded-xl border border-gray-200">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <Input
                placeholder="Search packing materials..."
                className="pl-10 bg-white border-gray-300 focus:border-amber-500 focus:ring-amber-500 shadow-sm"
                containerClassName="w-full"
                onChange={(e) => table.setGlobalFilter(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <FilterDialog columns={columns} table={table} />

            <CSVLink data={filterCsvData(data as Data)} filename="packing_materials_export.csv">
              <Button variant={"outline"} className="gap-2 bg-emerald-600 text-white hover:bg-emerald-700 hover:text-white border-emerald-600 shadow-lg transition-all duration-200 hover:shadow-xl">
                <Download size={16} />
                Export
              </Button>
            </CSVLink>

            {onAddItem && (
              <Button variant={"outline"} className="gap-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white hover:from-amber-700 hover:to-orange-700 hover:text-white border-0 shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105" onClick={onAddItem}>
                <CirclePlus size={16} />
                {addText || "Add"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div>
          <Table className="w-full table-fixed">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="bg-gradient-to-r from-gray-50 to-amber-50 border-b border-gray-200">
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead 
                        key={header.id} 
                        style={{ width: header.column.getSize() }}
                        className="font-semibold text-gray-700 py-4 px-6 text-left"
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
                  <TableCell colSpan={columns.length} className="h-32 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-amber-600"></div>
                      <span className="text-gray-500">Loading packing materials...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row, rowIndex) => (
                  <TableRow 
                    key={row.id} 
                    data-state={row.getIsSelected() && "selected"}
                    className={`
                      transition-all duration-200 hover:bg-amber-50 border-b border-gray-100
                      ${rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}
                      hover:shadow-md cursor-pointer
                    `}
                  >
                    {row.getVisibleCells().map((cell, index) => {
                      const isFirstCell = index === 0;
                      const isActionsCell = cell.column.id === 'actions';
                      return (
                        <TableCell
                          key={cell.id}
                          className={`
                            py-4 px-6 transition-all duration-200
                            ${isActionsCell ? "cursor-default" : "cursor-pointer"}
                            ${isFirstCell ? "font-medium text-amber-600" : "text-gray-700"}
                          `}
                          onClick={() => {
                            if (!isActionsCell) {
                              const PackingMaterialId = row.original.id;
                              navigate(`/item-master/packing-material/information/${PackingMaterialId}`);
                            }
                          }}
                        >
                          <div className={isFirstCell ? "flex items-center space-x-2" : ""}>
                            {isFirstCell && (
                              <div className="w-2 h-2 bg-amber-600 rounded-full"></div>
                            )}
                            <span>{flexRender(cell.column.columnDef.cell, cell.getContext())}</span>
                          </div>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-gray-500 font-medium">No packing materials found</p>
                        <p className="text-gray-400 text-sm">Try adjusting your search criteria</p>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      
      {/* Enhanced Pagination */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <DataTablePagination table={table} />
      </div>
    </div>
  );
}


interface FilterDialogProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  table: TableType<TData>;
}

function FilterDialog<TData, TValue>({ columns, table }: FilterDialogProps<TData, TValue>) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* <DialogTrigger>
        <Button variant={"outline"} className="gap-2 bg-indigo-600 text-white hover:bg-indigo-700 hover:text-white border-indigo-600 shadow-lg transition-all duration-200">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z" />
          </svg>
          Filters
        </Button>
      </DialogTrigger> */}
      <DialogContent className="bg-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900 flex items-center">
            <div className="w-8 h-8 bg-gradient-to-r from-amber-500 to-orange-500 rounded-lg flex items-center justify-center mr-3">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z" />
              </svg>
            </div>
            Advanced Filters
          </DialogTitle>
        </DialogHeader>
        <DialogDescription>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            {columns.map((column) => {
              if (!column.id) return null;
              if (!column.header) return null;
              if (column.id == "Actions" || column.id == "actions") return null;

              return (
                <div key={column.id} className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700 flex items-center">
                    <div className="w-2 h-2 bg-amber-500 rounded-full mr-2"></div>
                    {String(column.header)}
                  </Label>
                  <Input
                    placeholder={`Filter by ${column.header}...`}
                    value={table.getColumn(column.id ?? "")?.getFilterValue() as string}
                    onChange={(e) =>
                      table.getColumn(column.id ?? "")?.setFilterValue(e.target.value)
                    }
                    className="border-gray-300 focus:border-amber-500 focus:ring-amber-500 shadow-sm"
                  />
                </div>
              );
            })}
          </div>
        </DialogDescription>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setOpen(false);
              table.resetColumnFilters();
            }}
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Clear All
          </Button>
          <Button
            onClick={() => setOpen(false)}
            className="bg-gradient-to-r from-amber-600 to-orange-600 text-white hover:from-amber-700 hover:to-orange-700"
          >
            Apply Filters
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
