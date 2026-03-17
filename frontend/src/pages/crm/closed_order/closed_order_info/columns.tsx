import { ArrowUpDown, Package, Hash, DollarSign, Percent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { ClosedOrderItem } from "@/types/crm_closedorder";

export const columns = (_onEditClick: (id: string) => void, _onDeleteClick: (id: string) => void) => {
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
      id: "product_name",
      accessorKey: "product_name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Package className="mr-2 h-4 w-4 text-blue-600" />
          Product Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Package className="w-4 h-4 text-blue-600" />
          </div>
          <span className="font-medium text-gray-900">{row.getValue("product_name")}</span>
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
          <Hash className="mr-2 h-4 w-4 text-green-600" />
          Quantity
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Hash className="w-4 h-4 text-green-600" />
          <span className="text-gray-700 font-medium">{row.getValue("quantity")}</span>
        </div>
      ),
    },
    {
      id: "hsn_code",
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
      accessorKey: "hsn_code",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Hash className="w-4 h-4 text-orange-600" />
          <span className="text-gray-700 font-mono text-sm">
            {row.getValue("hsn_code") || "-"}
          </span>
        </div>
      ),
    },
    {
      id: "mrp",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <DollarSign className="mr-2 h-4 w-4 text-purple-600" />
          MRP
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "mrp",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <span className="text-gray-500">₹</span>
          <span className="text-gray-700 font-medium">
            {Number(row.getValue("mrp") || 0).toFixed(2)}
          </span>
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
          <Percent className="mr-2 h-4 w-4 text-indigo-600" />
          Rate
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "rate",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <span className="text-gray-500">₹</span>
          <span className="text-gray-700 font-medium">
            {Number(row.getValue("rate") || 0).toFixed(2)}
          </span>
        </div>
      ),
    },
  ] as ColumnDef<ClosedOrderItem>[];
};