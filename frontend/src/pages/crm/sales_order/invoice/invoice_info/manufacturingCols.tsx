import { ArrowUpDown, Trash2, Eye, Pencil, Hash, FileText, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";

export const manufacturingColumns = (_onEditClick: (id: string) => void, onDeleteClick: (id: string) => void) => {
  return [
    {
      id: "index",
      header: () => (
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">
            <Hash className="w-3 h-3 text-blue-600" />
          </div>
          <span className="font-semibold">#</span>
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center shadow-sm">
            <span className="text-white font-bold text-sm">{row.index + 1}</span>
          </div>
        </div>
      ),
    },
    {
      id: "item_name",
      accessorKey: "item_name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center space-x-2">
            <FileText className="w-4 h-4 text-purple-600" />
            <span className="font-semibold">Description</span>
            <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
          </div>
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Package className="w-4 h-4 text-purple-600" />
          <span className="font-medium text-gray-900">{row.getValue("item_name")}</span>
        </div>
      ),
    },
    {
      id: "quantity",
      accessorKey: "quantity",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
            </svg>
            <span className="font-semibold">Quantity</span>
            <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
          </div>
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center">
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold text-sm">
            {row.getValue("quantity")}
          </span>
        </div>
      ),
    },
    {
      id: "hsn_code",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
            </svg>
            <span className="font-semibold">HSN Code</span>
            <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
          </div>
        </Button>
      ),
      accessorKey: "hsn_code",
      cell: ({ row }) => (
        <span className="font-mono text-sm bg-orange-50 text-orange-700 px-2 py-1 rounded border border-orange-200">
          {row.getValue("hsn_code") || "N/A"}
        </span>
      ),
    },
    {
      id: "rate",
      accessorKey: "rate",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-semibold">Rate</span>
            <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
          </div>
        </Button>
      ),
      cell: ({ row }) => (
        <span className="font-semibold text-blue-600">
          ₹{Number(row.getValue("rate")).toLocaleString()}
        </span>
      ),
    },
    {
      id: "amount",
      accessorKey: "amount",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="font-semibold">Total Amount</span>
            <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
          </div>
        </Button>
      ),
      cell: ({ row }) => (
        <span className="font-bold text-lg text-green-600">
          ₹{Number(row.getValue("amount")).toLocaleString()}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => (
        <div className="text-right font-semibold text-gray-700">Actions</div>
      ),
      cell: ({ row }) => (
        <div className="text-right flex justify-end gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={(e) => {
              e.stopPropagation();
              window.open(`/crm/sales-order/invoice/invoice-info/items-view/${row.original.id}`, '_blank');
            }}
            className="gap-2 border-blue-300 text-blue-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-400 transition-all duration-200"
          >
            <Eye size={14} />
            View
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={(e) => {
              e.stopPropagation();
              window.open(`/crm/sales-order/invoice/invoice-info/items-edit/${row.original.id}`, '_blank');
            }}
            className="gap-2 border-purple-300 text-purple-600 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-400 transition-all duration-200"
          >
            <Pencil size={14} />
            Edit
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={(e) => {
              e.stopPropagation();
              onDeleteClick(String(row.original.id));
            }}
            className="gap-2 border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-400 transition-all duration-200"
          >
            <Trash2 size={14} />
            Delete
          </Button>
        </div>
      ),
    },
  ] as ColumnDef<any>[];
};