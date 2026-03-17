import * as React from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  SortingState,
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
import { Button } from "../ui/button";
import { CirclePlus, Download } from "lucide-react";
import { DataTablePagination } from "../ui/table-pagination";
import { CSVLink } from "react-csv";
import { Data } from "react-csv/lib/core";

// --- FIX 1: The props interface is updated to accept 'onRowClick' ---
interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  onAddItem?: () => void;
  addText?: string;
  onRowClick?: (row: TData) => void; // Add the onRowClick prop
  searchKey?: string; // Optional key for global search placeholder
}

export function NewVendorTable<TData, TValue>({
  columns,
  data,
  isLoading = false,
  onAddItem,
  addText,
  onRowClick, // Destructure the new prop
  searchKey = "items", // Default search placeholder
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  // This function can be expanded or removed if not needed.
  // For now, it's simplified.
  function filterCsvData(csvData: any[]): Data {
    return csvData.map(row => {
        const newRow = { ...row };
        // Remove complex objects or format dates for CSV export if necessary
        Object.keys(newRow).forEach(key => {
            if (typeof newRow[key] === 'object' && newRow[key] !== null) {
                delete newRow[key];
            }
        });
        return newRow;
    });
  }

  return (
    <div className="space-y-6">
      {/* Search and Actions Bar */}
      <div className="bg-gradient-to-r from-gray-50 to-orange-50 p-4 rounded-xl border border-gray-200">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <Input
                placeholder={`Search ${searchKey}...`}
                className="pl-10 bg-white border-gray-300 focus:border-orange-500 focus:ring-orange-500 shadow-sm"
                containerClassName="w-full"
                onChange={(e) => table.setGlobalFilter(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <CSVLink data={filterCsvData(data as Data)} filename="new_vendors_export.csv">
              <Button variant={"outline"} className="gap-2 bg-green-600 text-white hover:bg-green-700 hover:text-white border-green-600 shadow-lg transition-all duration-200 hover:shadow-xl">
                <Download size={16} />
                Export
              </Button>
            </CSVLink>

            {onAddItem && (
              <Button variant={"outline"} className="gap-2 bg-gradient-to-r from-orange-600 to-red-600 text-white hover:from-orange-700 hover:to-red-700 hover:text-white border-0 shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105" onClick={onAddItem}>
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
                <TableRow key={headerGroup.id} className="bg-gradient-to-r from-gray-50 to-orange-50 border-b border-gray-200">
                  {headerGroup.headers.map((header) => (
                    <TableHead 
                      key={header.id} 
                      style={{ width: header.column.getSize() }}
                      className="font-semibold text-gray-700 py-4 px-6 text-left"
                    >
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-32 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-600"></div>
                      <span className="text-gray-500">Loading vendors...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row, rowIndex) => (
                  <TableRow 
                    key={row.id} 
                    data-state={row.getIsSelected() && "selected"}
                    onClick={() => onRowClick && onRowClick(row.original)}
                    className={`
                      transition-all duration-200 hover:bg-orange-50 border-b border-gray-100
                      ${rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}
                      hover:shadow-md ${onRowClick ? "cursor-pointer" : ""}
                    `}
                  >
                    {row.getVisibleCells().map((cell, index) => {
                      const isActionsCell = cell.column.id === 'actions';
                      const isFirstCell = index === 0;
                      return (
                        <TableCell
                          key={cell.id}
                          className={`
                            py-4 px-6 transition-all duration-200
                            ${isActionsCell ? "cursor-default" : "cursor-pointer"}
                            ${isFirstCell ? "font-medium text-orange-600" : "text-gray-700"}
                          `}
                          onClick={(e) => {
                            if (isActionsCell) {
                              e.stopPropagation();
                            }
                          }}
                        >
                          <div className={isFirstCell ? "flex items-center space-x-2" : ""}>
                            {isFirstCell && (
                              <div className="w-2 h-2 bg-orange-600 rounded-full"></div>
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
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-gray-500 font-medium">No vendors found</p>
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