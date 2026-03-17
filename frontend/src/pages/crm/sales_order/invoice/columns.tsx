import { ArrowUpDown, Trash2, Pencil, FileText, Building2, Calendar, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Invoice } from "@/types/crm_invoice";

export const columns = (onEditClick: (id: string) => void, onDeleteClick: (id: string) => void) => {
  return [
    // {
    //   id: "index",
    //   header: () => (
    //     <div className="flex items-center space-x-2">
    //       <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">
    //         <Hash className="w-3 h-3 text-blue-600" />
    //       </div>
    //       <span className="font-semibold">#</span>
    //     </div>
    //   ),
    //   cell: ({ row }) => (
    //     <div className="flex items-center space-x-2">
    //       <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center shadow-sm">
    //         <span className="text-white font-bold text-sm">{row.index + 1}</span>
    //       </div>
    //     </div>
    //   ),
    // },
    {
      id: "customerName",
      accessorKey: "customerName",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-purple-600" />
            <span className="font-semibold">Customer Name</span>
            <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
          </div>
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
            <Building2 className="w-4 h-4 text-purple-600" />
          </div>
          <span className="font-medium text-gray-900">{row.getValue("customerName")}</span>
        </div>
      ),
    },
    {
      id: "address",
      accessorKey: "address",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center space-x-2">
            <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="font-semibold">Address</span>
            <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
          </div>
        </Button>
      ),
      cell: ({ row }) => (
        <div className="max-w-xs">
          <span className="text-sm text-gray-600 line-clamp-2">{row.getValue("address")}</span>
        </div>
      ),
    },
    {
      id: "customerGstin",
      accessorKey: "customerGstin",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center space-x-2">
            <BadgeCheck className="w-4 h-4 text-green-600" />
            <span className="font-semibold">GSTIN</span>
            <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
          </div>
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <span className="font-mono text-sm bg-green-50 text-green-700 px-2 py-1 rounded border border-green-200">
            {row.getValue("customerGstin") || "N/A"}
          </span>
        </div>
      ),
    },
    {
      id: "invoiceNo",
      accessorKey: "invoiceNo",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center space-x-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <span className="font-semibold">Invoice No.</span>
            <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
          </div>
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <span className="font-semibold text-blue-600">{row.getValue("invoiceNo")}</span>
        </div>
      ),
    },
    {
      id: "date",
      accessorKey: "date",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-indigo-600" />
            <span className="font-semibold">Date</span>
            <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
          </div>
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-indigo-600" />
          <span className="text-sm text-gray-700">{row.getValue("date")}</span>
        </div>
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
              onEditClick(String(row.original.id));
            }}
            className="gap-2 border-blue-300 text-blue-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-400 transition-all duration-200"
          >
            <Pencil size={16} />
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
            <Trash2 size={16} />
            Delete
          </Button>
        </div>
      ),
    },
  ] as ColumnDef<Invoice>[];
};