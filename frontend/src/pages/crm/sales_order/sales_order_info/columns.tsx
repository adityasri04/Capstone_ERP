import { ArrowUpDown, Trash2, Pencil} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { SalesOrderItem } from "@/types/crm_salesorder";

export const columns = (onEditClick: (id: string) => void, onDeleteClick: (id: string) => void , 
onPushToQuality: (item: SalesOrderItem) => void,
  onPushToInstallation: (item: SalesOrderItem) => void
) => {
  return [
    {
      id: "index",
      size: 60,
      maxSize: 60,
      minSize: 50,
      header: () => (
        <div className="flex items-center font-semibold text-gray-700">
          <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
          </svg>
          No.
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-800 font-semibold text-sm">
            {row.index + 1}
          </span>
        </div>
      ),
    },
    {
      id: "product_name",
      accessorKey: "product_name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-blue-600 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <svg className="w-4 h-4 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          Product Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="font-medium text-gray-900">
          {row.original.product_name}
        </div>
      ),
    },
    {
      id: "quantity",
      accessorKey: "quantity",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-blue-600 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <svg className="w-4 h-4 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          Quantity
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
          {row.original.quantity}
        </span>
      ),
    },
    {
      id: "hsn_code",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-blue-600 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <svg className="w-4 h-4 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
          </svg>
          HSN Code
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "hsn_code",
      cell: ({ row }) => (
        <div className="font-mono text-sm bg-gray-100 px-3 py-1 rounded inline-block">
          {row.original.hsn_code}
        </div>
      ),
    },
    {
      id: "mrp",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-blue-600 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <svg className="w-4 h-4 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          MRP
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "mrp",
      cell: ({ row }) => (
        <div className="text-gray-900 font-medium">
          ₹{row.original.mrp}
        </div>
      ),
    },
    {
      id: "rate",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-blue-600 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <svg className="w-4 h-4 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 8h6m-5 0a3 3 0 110 6H9l3 3m-3-6h6m6 1a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Rate
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "rate",
      cell: ({ row }) => (
        <div className="text-gray-900 font-medium">
          ₹{row.original.rate}
        </div>
      ),
    },
    {
      id: "actions",
      header: () => (
        <div className="text-right font-semibold text-gray-700">
          <svg className="w-4 h-4 inline mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
          </svg>
          Actions
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-right flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEditClick(String(row.original.id))}
            className="hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 transition-all duration-200 flex items-center gap-1"
          >
            <Pencil size={14} />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPushToQuality(row.original)}
            className="hover:bg-purple-50 hover:text-purple-700 hover:border-purple-300 transition-all duration-200 flex items-center gap-1"
          >
            Push to Quality
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPushToInstallation(row.original)}
            className="hover:bg-green-50 hover:text-green-700 hover:border-green-300 transition-all duration-200 flex items-center gap-1"
          >
            Push to Installation
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDeleteClick(String(row.original.id))}
            className="hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-all duration-200"
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ] as ColumnDef<SalesOrderItem>[];
};