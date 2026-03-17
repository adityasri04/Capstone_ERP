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
import { CirclePlus, Download, Search, Factory, Briefcase, ShoppingCart } from "lucide-react";
import { DataTablePagination } from "../ui/table-pagination";
import { useNavigate } from "react-router-dom";
import { Invoice } from "@/types/crm_invoice";
import { CSVLink } from "react-csv";
import { Data } from "react-csv/lib/core";
import { formatDate } from "@/lib/utils";

interface CrmInvoiceTableProps<TData, TValue> {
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

export function CrmInvoiceTable<TData extends Invoice, TValue>({
  columns,
  data,
  isLoading = false,
  onAddManufacturing,
  onAddService,
  onAddTrading,
  onAddItem,
  addText,
  navigationContext = 'sales-order',
  closedOrderId,
}: CrmInvoiceTableProps<TData, TValue>) {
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
      <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-4 rounded-xl border border-gray-200">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search invoices..."
                className="pl-10 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500 shadow-sm"
                containerClassName="w-full"
                onChange={(e) => table.setGlobalFilter(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <CSVLink data={filterCsvData(data as Data)} filename="invoices.csv">
              <Button
                variant={"outline"}
                className="gap-2 bg-green-600 text-white hover:bg-green-700 hover:text-white border-green-600 shadow-lg transition-all duration-200 hover:shadow-xl"
              >
                <Download size={16} />
                Export
              </Button>
            </CSVLink>
            
            {onAddItem && (
              <Button
                variant={"outline"}
                className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 hover:text-white border-0 shadow-lg transition-all duration-200 hover:shadow-xl"
                onClick={onAddItem}
              >
                <CirclePlus size={16} />
                {addText || "Add Item"}
              </Button>
            )}
            
            {/* Invoice Type Buttons */}
            {onAddManufacturing && (
              <Button
                variant={"outline"}
                className="gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 hover:text-white border-0 shadow-lg transition-all duration-200 hover:shadow-xl"
                onClick={onAddManufacturing}
              >
                <Factory size={16} />
                Manufacturing
              </Button>
            )}
            
            {onAddService && (
              <Button
                variant={"outline"}
                className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:from-blue-700 hover:to-cyan-700 hover:text-white border-0 shadow-lg transition-all duration-200 hover:shadow-xl"
                onClick={onAddService}
              >
                <Briefcase size={16} />
                Service
              </Button>
            )}
            
            {onAddTrading && (
              <Button
                variant={"outline"}
                className="gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 hover:text-white border-0 shadow-lg transition-all duration-200 hover:shadow-xl"
                onClick={onAddTrading}
              >
                <ShoppingCart size={16} />
                Trading
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id} style={{ width: header.column.getSize() }} className="font-semibold text-black py-4 px-6 text-left">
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
                    <span className="text-black">Loading...</span>
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row, rowIndex) => (
                  <TableRow 
                    key={row.id} 
                    data-state={row.getIsSelected() && "selected"}
                    className={`
                      transition-all duration-200 hover:bg-blue-50 border-b border-gray-100 cursor-pointer
                      ${rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}
                      hover:shadow-md
                    `}
                  >
                    {row.getVisibleCells().map((cell, index) => {
                      const isLastCell = index === row.getVisibleCells().length - 1;
                      return (
                        <TableCell
                          key={cell.id}
                          className={`${isLastCell ? "cursor-default" : "cursor-pointer"} text-black py-4 px-6`}
                          onClick={() => {
                            if (!isLastCell) {
                              const invoiceId = row.original.id;
                              if (navigationContext === 'closed-order' && closedOrderId) {
                                navigate(`/crm/closed-order/information/${closedOrderId}/invoice/invoice-info/${invoiceId}`);
                              } else {
                                navigate(`/crm/sales-order/invoice/invoice-info/${invoiceId}`);
                              }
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
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    <span className="text-black">No results.</span>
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