import {
  ColumnDef,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  flexRender,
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
import { formatDate } from "@/lib/utils";
import { useNavigate, useParams } from "react-router-dom";
import { EnquiryItem } from "@/types/crm_enquiry";
import { useEffect, useState } from "react";
import { ScrollArea } from "../ui/scroll-area";
import { Item } from "@/types/items";

interface EnquiryItemsTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  onAddItem?: () => void;
  addText?: string;
  itemsMasterList?: Item[];
}

export function EnquiryItemsTable<TData extends EnquiryItem, TValue>({
  columns,
  data,
  isLoading = false,
  onAddItem,
  addText,
  itemsMasterList = [],
}: EnquiryItemsTableProps<TData, TValue>) {
  const navigate = useNavigate();
  const { id: enquiryId } = useParams<{ id: string }>();
  const [selectedItems, setSelectedItems] = useState<TData[]>(data);
  const [search, setSearch] = useState("");
  const [quantity] = useState<number>(1);
  const [filteredItems, setFilteredItems] = useState<Item[]>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const table = useReactTable({
    data: selectedItems,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableSorting: true,
    enableMultiRowSelection: false,
    enableRowSelection: true,
    enableFilters: true,
    state: {
      globalFilter,
    },
    onGlobalFilterChange: setGlobalFilter,
  });

  useEffect(() => {
    setSelectedItems(data);
  }, [data]);

  useEffect(() => {
    const filtered = itemsMasterList.filter((item) =>
      item.name.toLowerCase().includes(search.toLowerCase()),
    );
    setFilteredItems(filtered);
  }, [search, itemsMasterList]);

  const handleItemSelect = (item: Item) => {
    const exists = selectedItems.find((row: any) => row.name === item.name);
    if (!exists) {
      const newItem = {
        name: item.name,
        quantity: quantity || 1,
        hsn_code: item.hsn_code,
        model: item.model,
        specifications: item.specifications,
      } as unknown as TData;

      setSelectedItems((prev) => [...prev, newItem]);
    }
    setSearch("");
    setFilteredItems([]);
  };

  function filterCsvData(data: any[]) {
    return data.map((row) => {
      const filtered = Object.fromEntries(
        Object.entries(row).map(([key, value]) => {
          if (
            typeof value === "string" &&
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
      {/* DROPDOWN LIST FOR MASTER ITEMS */}
      {search && (
        <ScrollArea className="max-h-48 border-2 border-blue-200 rounded-lg shadow-lg bg-white z-10 relative">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handleItemSelect(item)}
                className="cursor-pointer px-4 py-3 hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-0"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.description}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-6 text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-full mx-auto mb-3 flex items-center justify-center">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <p className="text-sm text-gray-500">No items found</p>
            </div>
          )}
        </ScrollArea>
      )}

      {/* Search and Actions Bar */}
      <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-4 rounded-xl border border-gray-200">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <Input
                placeholder="Search enquiry items..."
                className="pl-10 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500 shadow-sm"
                containerClassName="w-full"
                value={globalFilter ?? ''}
                onChange={(e) => setGlobalFilter(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <CSVLink data={filterCsvData(data as Data)} filename="enquiry_items_export.csv">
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
                className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 hover:text-white border-0 shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105"
                onClick={onAddItem}
              >
                <CirclePlus size={16} />
                {addText || "Add Item"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200">
                  {headerGroup.headers.map((header) => (
                    <TableHead 
                      key={header.id}
                      className="font-semibold text-gray-700 py-4 px-6 text-left"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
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
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      <span className="text-gray-500">Loading items...</span>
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
                      hover:shadow-md
                    `}
                  >
                    {row.getVisibleCells().map((cell, index) => {
                      const isLast = index === row.getVisibleCells().length - 1;
                      const isFirst = index === 0;
                      return (
                        <TableCell
                          key={cell.id}
                          className={`
                            py-4 px-6 transition-all duration-200
                            ${isLast ? "cursor-default" : "cursor-pointer"}
                            ${isFirst ? "font-medium text-blue-600" : "text-gray-700"}
                          `}
                          onClick={() => {
                            if (!isLast) {
                              const itemId = row.original.item_id;
                              navigate(`/crm/enquiry/information/${enquiryId}/item/${itemId}`);
                            }
                          }}
                        >
                          <div className={isFirst ? "flex items-center space-x-2" : ""}>
                            {isFirst && (
                              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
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
                        <p className="text-gray-500 font-medium">No items added yet</p>
                        <p className="text-gray-400 text-sm">Add items to this enquiry to get started</p>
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