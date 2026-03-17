import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";

export const usedCols = (onEditClick: (id: string) => void, onDeleteClick: (id: string) => void) => {
  return [
    {
      id: "index",
      size: 60,
      maxSize: 60,
      minSize: 50,
      header: () => (
        <div className="flex items-center font-semibold text-gray-700">
          No.
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <span className="w-7 h-7 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
            {row.index + 1}
          </span>
        </div>
      ),
    },
    {
      id: "item_name",
      accessorFn: (row: any) => row.Name || row.name || row.item_name || "",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-pink-600 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 011-1h1a2 2 0 100-4H7a1 1 0 01-1-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
            </svg>
            Semi Finished Name
          </div>
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="font-medium text-gray-900">
          {row.getValue("item_name")}
        </div>
      ),
    },
    {
      id: "qty_used",
      accessorFn: (row: any) => row["Qty Used"] || row.gross_amount || row.quantity || 0,
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-pink-600 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
            Qty Used
          </div>
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="text-orange-700 font-medium">
          {row.getValue("qty_used")}
        </div>
      ),
    },
    {
      id: "qty_remaining_for",
      accessorFn: (row: any) => row["Qty Remaining For -"] || row.qty_remaining_for || 0,
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-pink-600 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Remaining For
          </div>
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="text-emerald-700 font-medium">
          {row.getValue("qty_remaining_for")}
        </div>
      ),
    },
    {
      id: "self_batch_no",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-pink-600 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Batch No.
          </div>
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorFn: (row: any) => row["Batch No."] || row.self_batch_no || "",
      cell: ({ row }) => (
        <div className="font-mono text-sm bg-rose-100 text-rose-800 px-2 py-1 rounded">
          {row.getValue("self_batch_no")}
        </div>
      ),
    },
    {
      id: "inward_location",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-pink-600 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Location
          </div>
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorFn: (row: any) => row.Location || row.inward_location || "",
      cell: ({ row }) => (
        <div className="text-teal-700 font-medium bg-teal-50 px-2 py-1 rounded">
          {row.getValue("inward_location")}
        </div>
      ),
    },
    {
      id: "inward_date",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-pink-600 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Entry Date
          </div>
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorFn: (row: any) => row["Entry Date"] || row.inward_date || "",
      cell: ({ row }) => (
        <div className="text-blue-700 font-medium bg-blue-50 px-2 py-1 rounded">
          {row.getValue("inward_date")}
        </div>
      ),
    },
    {
      id: "actions",
      header: () => (
        <div className="flex items-center justify-center font-semibold text-gray-700">
          <svg className="w-4 h-4 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
          </svg>
          Actions
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex justify-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => row.original.id !== undefined && onEditClick(String(row.original.id))}
            className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300 transition-all duration-200 shadow-sm"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => row.original.id !== undefined && onDeleteClick(String(row.original.id))}
            className="bg-red-50 border-red-200 text-red-700 hover:bg-red-100 hover:border-red-300 transition-all duration-200 shadow-sm"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete
          </Button>
        </div>
      ),
    },
  ] as ColumnDef<InventoryStockRawMaterial>[];
};