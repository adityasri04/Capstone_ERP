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
import { CirclePlus, Download } from "lucide-react";
import { DataTablePagination } from "../ui/table-pagination";
import { CSVLink } from "react-csv";
import { Data } from "react-csv/lib/core";

// --- FIX 1: The props interface is updated to accept 'onRowClick' ---
interface CurrentContractorTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  onAddItem?: () => void;
  addText?: string;
  onRowClick?: (row: TData) => void; // Add the onRowClick prop
}

export function CurrentContractorTable<TData, TValue>({
  columns,
  data,
  isLoading = false,
  onAddItem,
  addText,
  onRowClick, // Destructure the new prop
}: CurrentContractorTableProps<TData, TValue>) {
  const table = useReactTable({
    columns,
    data,
    enableSorting: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  function filterCsvData(data: any[]) {
    // This function can be simplified or customized as needed for CSV export
    return data.map((row) => {
      const { bank_details, ...rest } = row; // Example of removing complex objects
      return rest;
    });
  }

  return (
    <div className="pt-6">
      <div className="flex items-center">
        <Input
          placeholder="Search items"
          containerClassName="w-full"
          onChange={(e) => table.setGlobalFilter(e.target.value)}
        />

        <CSVLink data={filterCsvData(data as Data)} filename="export.csv">
          <Button variant={"outline"} className="ml-4 gap-2 bg-blue-600 text-white hover:bg-blue-700 hover:text-white">
            <Download size={16} />
            Download
          </Button>
        </CSVLink>

        {onAddItem && (
          <Button variant={"outline"} className="ml-4 gap-2 bg-blue-600 text-white hover:bg-blue-700 hover:text-white" onClick={onAddItem}>
            <CirclePlus size={16} />
            {addText || "Add"}
          </Button>
        )}      </div>

      <div className="mt-8 flex items-start">
        <div className="rounded-md border flex-1">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id} style={{ width: header.column.getSize() }}>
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
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  // --- FIX 2: onClick is added to the entire row ---
                  <TableRow 
                    key={row.id} 
                    data-state={row.getIsSelected() && "selected"}
                    onClick={() => onRowClick && onRowClick(row.original)}
                    className={onRowClick ? "cursor-pointer" : ""}
                  >
                    {row.getVisibleCells().map((cell) => (
                      // --- FIX 3: The hardcoded cell onClick is removed ---
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      <DataTablePagination table={table} />
    </div>
  );
}
