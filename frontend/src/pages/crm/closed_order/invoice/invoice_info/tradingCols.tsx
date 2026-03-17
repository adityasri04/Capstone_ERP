import { ArrowUpDown, Trash2, Edit2, FileText, Hash, Package, DollarSign, Percent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { InvoiceItem } from "@/types/crm_invoice";

export const tradingColumns = (onEditClick: (id: string) => void, onDeleteClick: (id: string) => void) => {
  return [
    {
      id: "index",
      header: () => (
        <div className="flex items-center space-x-2 font-semibold text-gray-700">
          <span>#</span>
        </div>
      ),
      cell: ({ row }) => (
        <div className="font-medium text-gray-900">
          {row.index + 1}
        </div>
      ),
      size: 60,
    },
    {
      id: "description",
      accessorKey: "description",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <FileText className="mr-2 h-4 w-4 text-blue-600" />
          Description
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <span className="font-medium text-gray-900">{row.getValue("description")}</span>
        </div>
      ),
    },
    {
      id: "quantity",
      accessorKey: "quantity",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Package className="mr-2 h-4 w-4 text-green-600" />
          Quantity
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Package className="w-4 h-4 text-green-600" />
          <span className="font-medium text-gray-900">{row.getValue("quantity")}</span>
        </div>
      ),
    },
    {
      id: "hsnCode",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Hash className="mr-2 h-4 w-4 text-orange-600" />
          HSN Code
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "hsnCode",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Hash className="w-4 h-4 text-orange-600" />
          <span className="font-mono text-gray-700">{row.getValue("hsnCode")}</span>
        </div>
      ),
    },
    {
      id: "rate",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <DollarSign className="mr-2 h-4 w-4 text-purple-600" />
          Rate
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "rate",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <DollarSign className="w-4 h-4 text-purple-600" />
          <span className="font-medium text-gray-900">₹{Number(row.getValue("rate")).toLocaleString()}</span>
        </div>
      ),
    },
    {
      id: "totalAmount",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <DollarSign className="mr-2 h-4 w-4 text-green-600" />
          Total Amount
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "totalAmount",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <DollarSign className="w-4 h-4 text-green-600" />
          <span className="font-bold text-green-600">₹{Number(row.getValue("totalAmount")).toLocaleString()}</span>
        </div>
      ),
    },
    {
      id: "SGST",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Percent className="mr-2 h-4 w-4 text-red-600" />
          SGST
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "SGST",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Percent className="w-4 h-4 text-red-600" />
          <span className="text-gray-700">{row.getValue("SGST")}%</span>
        </div>
      ),
    },
    {
      id: "CGST",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Percent className="mr-2 h-4 w-4 text-orange-600" />
          CGST
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "CGST",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Percent className="w-4 h-4 text-orange-600" />
          <span className="text-gray-700">{row.getValue("CGST")}%</span>
        </div>
      ),
    },
    {
      id: "IGST",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Percent className="mr-2 h-4 w-4 text-indigo-600" />
          IGST
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "IGST",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Percent className="w-4 h-4 text-indigo-600" />
          <span className="text-gray-700">{row.getValue("IGST")}%</span>
        </div>
      ),
    },
    {
      id: "actions",
      header: () => (
        <div className="text-right font-semibold text-gray-700">
          Actions
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex justify-end gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onEditClick(String(row.original.id))}
            className="gap-2 border-blue-200 text-blue-700 hover:bg-blue-50 hover:text-blue-800 hover:border-blue-300"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onDeleteClick(String(row.original.id))}
            className="gap-2 border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800 hover:border-red-300"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </Button>
        </div>
      ),
    },
  ] as ColumnDef<InvoiceItem>[];
};