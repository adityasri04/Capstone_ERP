import { ArrowUpDown, Calendar, Package, FileText, Weight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import {Quotation} from "@/types/quotations";

export const quotationCols = (_onEditClick: (id: string) => void, _onDeleteClick: (id: string) => void) => {
  return [
    {
      id: "index",
      header: () => (
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-md">
            #
          </div>
          <span className="font-semibold text-gray-700">ID</span>
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <span className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center text-blue-700 text-xs font-bold border border-blue-200">
            {row.index + 1}
          </span>
        </div>
      ),
    },
    {
      id: "date",
      accessorKey: "issue_date",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 hover:bg-transparent flex items-center space-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Calendar className="h-4 w-4 text-blue-600" />
          <span className="font-semibold text-gray-700">Date</span>
          <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="font-medium text-gray-700">{row.original.issue_date}</span>
      ),
    },
    {
      id: "item_name",
      accessorKey: "item_name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 hover:bg-transparent flex items-center space-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Package className="h-4 w-4 text-purple-600" />
          <span className="font-semibold text-gray-700">Item Name</span>
          <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="font-medium text-gray-900">{row.original.item_name}</span>
      ),
    },
    {
      id: "rate",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 hover:bg-transparent flex items-center space-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <FileText className="h-4 w-4 text-indigo-600" />
          <span className="font-semibold text-gray-700">Quotation No.</span>
          <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
        </Button>
      ),
      accessorKey: "quotation_no",
      cell: ({ row }) => (
        <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold border border-indigo-200 font-mono">
          {row.original.quotation_no}
        </span>
      ),
    },
    {
      id: "quantity",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 hover:bg-transparent flex items-center space-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Weight className="h-4 w-4 text-green-600" />
          <span className="font-semibold text-gray-700">Quantity (KG)</span>
          <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
        </Button>
      ),
      accessorKey: "quantity",
      cell: ({ row }) => (
        <span className="font-semibold text-green-600">{row.original.quantity} KG</span>
      ),
    },
  ] as ColumnDef<Quotation>[];
};
