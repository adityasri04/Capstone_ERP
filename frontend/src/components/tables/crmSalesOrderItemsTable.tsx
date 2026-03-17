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
import { CirclePlus, Download, Package, Search } from "lucide-react";
import { DataTablePagination } from "../ui/table-pagination";
import { CSVLink } from "react-csv";
import { Data } from "react-csv/lib/core";
import { formatDate } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ScrollArea } from "../ui/scroll-area";
import { getItems, getBatchesForItem, getInventoryItems } from "@/lib/api";
import { SalesOrderItem } from "@/types/crm_salesorder";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SalesItemsTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  onAddItem?: (item: any) => void;
  addText?: string;
  salesOrderId?: string;
  onItemClick?: (item: TData) => void;
}

export function SalesItemsTable<TData extends SalesOrderItem, TValue>({
  columns,
  data,
  isLoading = false,
  onAddItem,
  addText,
  salesOrderId,
  onItemClick,
}: SalesItemsTableProps<TData, TValue>) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [quantity, setQuantity] = useState<number>(1);
  const [batchNo, setBatchNo] = useState<string | null>(null);
  const [filteredItems, setFilteredItems] = useState<any[]>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [itemsMasterList, setItemsMasterList] = useState<any[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [availableBatches, setAvailableBatches] = useState<string[]>([]);
  const [loadingBatches, setLoadingBatches] = useState(false);

  // Fetch inventory items when component mounts
  useEffect(() => {
    const fetchInventoryItems = async () => {
      setLoadingItems(true);
      try {
        const [rawMaterials, standardGoods, internalConsumables, subAssemblyGoods, semiFurnishedGoods, packingMaterials, finishedGoods, packedGoods] = await Promise.all([
          getInventoryItems({ item_type_id: 1, inventory_type_id: 4 }),
          getInventoryItems({ item_type_id: 2, inventory_type_id: 4 }),
          getInventoryItems({ item_type_id: 3, inventory_type_id: 4 }),
          getInventoryItems({ item_type_id: 4, inventory_type_id: 4 }),
          getInventoryItems({ item_type_id: 6, inventory_type_id: 4 }),
          getInventoryItems({ item_type_id: 7, inventory_type_id: 4 }),
          getInventoryItems({ item_type_id: 5, inventory_type_id: 4 }),
          getInventoryItems({ item_type_id: 8, inventory_type_id: 4 }),
        ]);

        const allInventoryItems = [
          ...rawMaterials.map((item: any) => ({ ...item, item_type: 1, type_name: 'Raw Material' })),
          ...standardGoods.map((item: any) => ({ ...item, item_type: 2, type_name: 'Standard Good' })),
          ...internalConsumables.map((item: any) => ({ ...item, item_type: 3, type_name: 'Internal Consumable' })),
          ...subAssemblyGoods.map((item: any) => ({ ...item, item_type: 4, type_name: 'Sub Assembly' })),
          ...semiFurnishedGoods.map((item: any) => ({ ...item, item_type: 6, type_name: 'Semi Furnished' })),
          ...packingMaterials.map((item: any) => ({ ...item, item_type: 7, type_name: 'Packing Material' })),
          ...finishedGoods.map((item: any) => ({ ...item, item_type: 5, type_name: 'Finished Good' })),
          ...packedGoods.map((item: any) => ({ ...item, item_type: 8, type_name: 'Packed Good' })),
        ];

        setItemsMasterList(allInventoryItems);
      } catch (error) {
        console.error("Error fetching inventory items:", error);
        try {
          const [rawMaterials, standardGoods, internalConsumables, subAssemblyGoods, semiFurnishedGoods, packingMaterials, finishedGoods, packedGoods] = await Promise.all([
            getItems({ item_type: 1 }),
            getItems({ item_type: 2 }),
            getItems({ item_type: 3 }),
            getItems({ item_type: 4 }),
            getItems({ item_type: 6 }),
            getItems({ item_type: 7 }),
            getItems({ item_type: 5 }),
            getItems({ item_type: 8 }),
          ]);

          const allItems = [
            ...rawMaterials.map((item: any) => ({ ...item, item_type: 1, type_name: 'Raw Material' })),
            ...standardGoods.map((item: any) => ({ ...item, item_type: 2, type_name: 'Standard Good' })),
            ...internalConsumables.map((item: any) => ({ ...item, item_type: 3, type_name: 'Internal Consumable' })),
            ...subAssemblyGoods.map((item: any) => ({ ...item, item_type: 4, type_name: 'Sub Assembly' })),
            ...semiFurnishedGoods.map((item: any) => ({ ...item, item_type: 6, type_name: 'Semi Furnished' })),
            ...packingMaterials.map((item: any) => ({ ...item, item_type: 7, type_name: 'Packing Material' })),
            ...finishedGoods.map((item: any) => ({ ...item, item_type: 5, type_name: 'Finished Good' })),
            ...packedGoods.map((item: any) => ({ ...item, item_type: 8, type_name: 'Packed Good' })),
          ];

          setItemsMasterList(allItems);
        } catch (fallbackError) {
          console.error("Error fetching item master data (fallback):", fallbackError);
        }
      } finally {
        setLoadingItems(false);
      }
    };

    fetchInventoryItems();
  }, []);

  // Fetch batches for selected item
  useEffect(() => {
    const fetchBatches = async () => {
      if (!selectedItem) {
        setAvailableBatches([]);
        return;
      }

      setLoadingBatches(true);
      try {
        let batches: string[] = [];
        
        if (selectedItem.self_batch_no && selectedItem.self_batch_no.trim() !== '') {
          batches.push(selectedItem.self_batch_no);
        }
        if (selectedItem.supplier_batch_no && selectedItem.supplier_batch_no.trim() !== '') {
          batches.push(selectedItem.supplier_batch_no);
        }
        
        if (batches.length === 0) {
          const fetchedBatches = await getBatchesForItem(
            selectedItem.item_code || selectedItem.id, 
            selectedItem.item_type || 1
          );
          batches = fetchedBatches || [];
        }
        
        const validBatches = batches.filter((batch: any) => 
          batch && typeof batch === 'string' && batch.trim() !== ''
        );
        setAvailableBatches(validBatches);
      } catch (error) {
        console.error("Error fetching batches:", error);
        setAvailableBatches([]);
      } finally {
        setLoadingBatches(false);
      }
    };

    fetchBatches();
  }, [selectedItem]);

  const table = useReactTable({
    data: data,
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
    const filtered = itemsMasterList.filter((item) =>
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.item_name?.toLowerCase().includes(search.toLowerCase()) ||
      item.item_code?.toLowerCase().includes(search.toLowerCase()) ||
      item.hsn_code?.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredItems(filtered);
  }, [search, itemsMasterList]);

  const handleItemSelect = (item: any) => {
    setSelectedItem(item);
    setSearch(item.name || item.item_name || item.item_code || '');
    setFilteredItems([]);
  };

  const handleSubmit = () => {
    if (!selectedItem) return;
    
    const exists = data.find((row: any) => row.product_name === (selectedItem.name || selectedItem.item_name || selectedItem.item_code));
    if (!exists) {
      const newItem = {
        id: `temp-${Date.now()}`,
        hsn_code: selectedItem.hsn_code || "",
        product_name: selectedItem.name || selectedItem.item_name || selectedItem.item_code || "",
        batch_no: batchNo || "",
        quantity: quantity || 1,
        mrp: selectedItem.mrp || selectedItem.price || 0,
        rate: selectedItem.purchase_rate || selectedItem.price || 0,
        sgst: (selectedItem.gst || 0) / 2,
        cgst: (selectedItem.gst || 0) / 2,
        igst: 0,
        total_gst: selectedItem.gst || 0,
        amount: ((selectedItem.purchase_rate || selectedItem.price || 0) * (quantity || 1)) + ((selectedItem.gst || 0) * (quantity || 1) / 100),
      };

      if (onAddItem) {
        onAddItem(newItem);
      }
      
      setSelectedItem(null);
      setSearch("");
      setBatchNo(null);
      setQuantity(1);
    }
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
      {/* Add Items Section */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border-2 border-purple-200 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
            <CirclePlus className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Add Items to Order</h3>
            <p className="text-sm text-gray-600">Search and add items from inventory</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Item Search */}
          <div className="md:col-span-5">
            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
              <Search className="w-4 h-4 mr-2 text-purple-600" />
              Search Items
            </label>
            <div className="relative">
              <Input
                placeholder="Search items from inventory..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                disabled={loadingItems}
                className="pl-10 border-purple-300 focus:border-purple-500 focus:ring-purple-500 bg-white shadow-sm"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              {loadingItems && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                </div>
              )}
            </div>
            {selectedItem && (
              <div className="mt-2 p-2 bg-white rounded-lg border border-purple-200 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 font-medium">{selectedItem.name || selectedItem.item_name}</span>
                  <span className="text-purple-600 text-xs font-medium">{selectedItem.type_name}</span>
                </div>
              </div>
            )}
          </div>

          {/* Quantity */}
          <div className="md:col-span-2">
            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
              <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
              </svg>
              Quantity
            </label>
            <Input
              type="number"
              placeholder="Qty"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="border-green-300 focus:border-green-500 focus:ring-green-500 text-center font-semibold"
            />
          </div>

          {/* Batch Number */}
          <div className="md:col-span-3">
            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
              <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              Batch Number
            </label>
            <Select
              value={batchNo || ""}
              onValueChange={(value) => setBatchNo(value)}
              disabled={!selectedItem || loadingBatches}
            >
              <SelectTrigger className="border-orange-300 focus:border-orange-500 focus:ring-orange-500 bg-white">
                <SelectValue placeholder={
                  loadingBatches ? "Loading batches..." : 
                  selectedItem ? "Select batch" : 
                  "Select item first"
                } />
              </SelectTrigger>
              <SelectContent>
                {availableBatches && availableBatches.length > 0 ? (
                  availableBatches
                    .filter(batch => batch && typeof batch === 'string' && batch.trim() !== '')
                    .map((batch: string) => (
                      <SelectItem key={batch} value={batch}>
                        <div className="flex items-center space-x-2">
                          <svg className="w-3 h-3 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                          </svg>
                          <span>{batch}</span>
                        </div>
                      </SelectItem>
                    ))
                ) : (
                  <div className="px-3 py-2 text-sm text-gray-500">
                    {selectedItem ? "No batches available" : "Select item first"}
                  </div>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Submit Button */}
          <div className="md:col-span-2 flex items-end">
            <Button
              className="w-full gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105"
              onClick={handleSubmit}
              disabled={!selectedItem || !batchNo}
            >
              <CirclePlus size={16} />
              Add Item
            </Button>
          </div>
        </div>
      </div>

      {/* DROPDOWN LIST FOR MASTER ITEMS */}
      {search && filteredItems.length > 0 && (
        <div className="bg-white rounded-xl border-2 border-purple-200 shadow-2xl overflow-hidden animate-in slide-in-from-top duration-300">
          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 px-4 py-3 border-b border-purple-200">
            <div className="flex items-center space-x-2">
              <Package className="w-4 h-4 text-purple-600" />
              <h4 className="font-semibold text-gray-900">Available Items</h4>
              <span className="text-sm text-gray-500">({filteredItems.length} found)</span>
            </div>
          </div>
          <ScrollArea className="max-h-64">
            {filteredItems.map((item) => (
              <div
                key={`${item.id}-${item.item_type}`}
                onClick={() => handleItemSelect(item)}
                className="group cursor-pointer px-4 py-3 hover:bg-purple-50 transition-all duration-200 border-b border-gray-100 last:border-0"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-1">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                        <Package className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
                          {item.name || item.item_name || item.item_code}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-gray-600 mt-1">
                          {item.hsn_code && (
                            <span className="flex items-center space-x-1">
                              <span className="font-medium">HSN:</span>
                              <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded">{item.hsn_code}</span>
                            </span>
                          )}
                          <span className="flex items-center space-x-1">
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            <span>{item.type_name || 'Item'}</span>
                          </span>
                          {item.inward_quantity && (
                            <span className="flex items-center space-x-1 text-green-600 font-medium">
                              <span>Stock:</span>
                              <span>{item.inward_quantity}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 text-xs ml-11">
                      {item.purchase_rate && (
                        <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                          Rate: ₹{item.purchase_rate}
                        </span>
                      )}
                      {item.mrp && (
                        <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                          MRP: ₹{item.mrp}
                        </span>
                      )}
                      {item.self_batch_no && (
                        <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium font-mono">
                          Batch: {item.self_batch_no}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </ScrollArea>
        </div>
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
                placeholder="Search items in table..."
                className="pl-10 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500 shadow-sm"
                containerClassName="w-full"
                onChange={(e) => table.setGlobalFilter(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <CSVLink data={filterCsvData(data as Data)} filename="sales-order-items.csv">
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
                onClick={() => navigate(`/crm/sales-order/information/${salesOrderId}/add`)}
              >
                <CirclePlus size={16} />
                {addText || "Add from Master"}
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
                <TableRow key={headerGroup.id} className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200">
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} className="font-semibold text-gray-700 py-4 px-6">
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
                      transition-all duration-200 hover:bg-blue-50 border-b border-gray-100 cursor-pointer
                      ${rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}
                      hover:shadow-md
                    `}
                    onClick={() => {
                      if (onItemClick) {
                        onItemClick(row.original);
                      }
                    }}
                  >
                    {row.getVisibleCells().map((cell, index) => {
                      const isFirst = index === 0;
                      return (
                        <TableCell
                          key={cell.id}
                          className={`
                            py-4 px-6 transition-all duration-200
                            ${isFirst ? "font-medium text-blue-600" : "text-gray-700"}
                          `}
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
                        <Package className="w-8 h-8 text-gray-400" />
                      </div>
                      <div>
                        <p className="text-gray-500 font-medium">No items added yet</p>
                        <p className="text-gray-400 text-sm">Use the search above to add items from inventory</p>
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