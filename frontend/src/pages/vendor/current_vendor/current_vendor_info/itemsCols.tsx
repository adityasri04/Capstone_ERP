import { ArrowUpDown, Package, Hash, DollarSign, Tag, Box, Scale, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Item } from "@/types/vendor_items";

export const itemsCols = (_onEditClick: (id: string) => void, _onDeleteClick: (id: string) => void) => {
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
      id: "item_code",
      accessorKey: "item_code",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 hover:bg-transparent flex items-center space-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Hash className="h-4 w-4 text-blue-600" />
          <span className="font-semibold text-gray-700">Item Code</span>
          <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="font-medium text-blue-600">{row.original.item_code}</span>
      ),
    },
    {
      id: "name",
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 hover:bg-transparent flex items-center space-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Package className="h-4 w-4 text-purple-600" />
          <span className="font-semibold text-gray-700">Name</span>
          <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="font-medium text-gray-900">{row.original.name}</span>
      ),
    },
    {
      id: "purchase_rate",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 hover:bg-transparent flex items-center space-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <DollarSign className="h-4 w-4 text-green-600" />
          <span className="font-semibold text-gray-700">Rate (₹)</span>
          <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
        </Button>
      ),
      accessorKey: "rate",
      cell: ({ row }) => (
        <span className="font-semibold text-green-600">₹{row.original.rate}</span>
      ),
    },
    {
      id: "category",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 hover:bg-transparent flex items-center space-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Tag className="h-4 w-4 text-orange-600" />
          <span className="font-semibold text-gray-700">Category</span>
          <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
        </Button>
      ),
      accessorKey: "item_category",
      cell: ({ row }) => (
        <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold border border-orange-200">
          {row.original.item_category}
        </span>
      ),
    },
    {
      id: "moq",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 hover:bg-transparent flex items-center space-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Box className="h-4 w-4 text-indigo-600" />
          <span className="font-semibold text-gray-700">MOQ</span>
          <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
        </Button>
      ),
      accessorKey: "moq",
      cell: ({ row }) => (
        <span className="font-medium text-gray-700">{row.original.moq}</span>
      ),
    },
    {
      id: "unit_of_measurement",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 hover:bg-transparent flex items-center space-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Scale className="h-4 w-4 text-teal-600" />
          <span className="font-semibold text-gray-700">UOM</span>
          <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
        </Button>
      ),
      accessorKey: "uom",
      cell: ({ row }) => (
        <span className="px-3 py-1 rounded-full bg-teal-100 text-teal-700 text-xs font-semibold border border-teal-200">
          {row.original.uom}
        </span>
      ),
    },
    {
      id: "item_quality",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 hover:bg-transparent flex items-center space-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Award className="h-4 w-4 text-yellow-600" />
          <span className="font-semibold text-gray-700">Quality</span>
          <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
        </Button>
      ),
      accessorKey: "item_quality",
      cell: ({ row }) => (
        <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-semibold border border-yellow-200">
          {row.original.item_quality}
        </span>
      ),
    },
  ] as ColumnDef<Item>[];
};
