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
import { CirclePlus } from "lucide-react";
import { DataTablePagination } from "../ui/table-pagination";
import { useNavigate } from "react-router-dom";
import { Invoice } from "@/types/crm_invoice";

interface InvoiceTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  onAddManufacturing?: () => void;
  onAddService?: () => void;
  onAddTrading?: () => void;
  onAddItem?: () => void;
  addText?: string;
  navigationContext?: 'sales-order' | 'closed-order';
  closedOrderId?: string;
}

export function InvoiceTable<TData extends Invoice, TValue>({
  columns,
  data,
  isLoading = false,
  onAddManufacturing,
  onAddService,
  onAddTrading,
  onAddItem,
  addText,
}: InvoiceTableProps<TData, TValue>) {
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


  return (
    <div className="space-y-6">
      {/* Search and Actions Bar */}
      <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-4 rounded-xl border border-gray-200">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <Input
                placeholder="Search invoices..."
                className="pl-10 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500 shadow-sm"
                containerClassName="w-full"
                onChange={(e) => table.setGlobalFilter(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {onAddItem && (
              <Button
                variant={"outline"}
                className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 hover:text-white border-0 shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105"
                onClick={onAddItem}
              >
                <CirclePlus size={16} />
                {addText || "Add Item"}
              </Button>
            )}
            {onAddManufacturing && (
              <Button
                variant={"outline"}
                className="gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 hover:text-white border-0 shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105"
                onClick={onAddManufacturing}
              >
                <CirclePlus size={16} />
                Manufacturing
              </Button>
            )}
            {onAddService && (
              <Button
                variant={"outline"}
                className="gap-2 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white hover:from-emerald-700 hover:to-emerald-800 hover:text-white border-0 shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105"
                onClick={onAddService}
              >
                <CirclePlus size={16} />
                Service
              </Button>
            )}
            {onAddTrading && (
              <Button
                variant={"outline"}
                className="gap-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-700 hover:to-purple-800 hover:text-white border-0 shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105"
                onClick={onAddTrading}
              >
                <CirclePlus size={16} />
                Trading
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-x-auto">
        <div>
          <Table className="w-full table-fixed">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200">
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead 
                        key={header.id} 
                        style={{ width: header.column.getSize() }}
                            className="font-semibold text-black py-4 px-6 text-left"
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
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                          <span className="text-black">Loading invoices...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row, rowIndex) => (
                  <TableRow 
                    key={row.id} 
                    data-state={row.getIsSelected() && "selected"}
                    className={`
                      transition-all duration-200 hover:bg-blue-50 border-b border-gray-100
                      ${rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}
                      hover:shadow-md cursor-pointer
                    `}
                  >
                    {row.getVisibleCells().map((cell, index) => {
                      const isFirstCell = index === 0;
                      const isActionsCell = cell.column.id === 'actions' || cell.column.id === 'Actions';
                      return (
                        <TableCell
                          key={cell.id}
                          className={`
                            py-4 px-6 transition-all duration-200
                            ${isActionsCell ? "cursor-default" : "cursor-pointer"}
                            ${isFirstCell ? "font-medium text-gray-700" : "text-gray-700"}
                          `}
                          onClick={() => {
                            if (!isActionsCell) {
                              const invoiceId = row.original.id;
                              navigate(`/invoice/information/${invoiceId}`);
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
                  <TableCell colSpan={columns.length} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div>
                            <p className="text-black font-medium">No invoices found</p>
                            <p className="text-black text-sm">Try adjusting your search criteria</p>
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
