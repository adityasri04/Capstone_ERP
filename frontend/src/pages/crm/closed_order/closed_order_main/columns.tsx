import { ArrowUpDown, User, FileText, Calendar, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { ClosedOrder } from "@/types/crm_closedorder";
import { Badge } from "@/components/ui/badge";

export const columns = (_onEditClick: (id: string) => void, _onDeleteClick: (id: string) => void) => {
  return [
    // {
    //   id: "index",
    //   header: () => (
    //     <div className="flex items-center space-x-2 font-semibold text-gray-700">
    //       <span>#</span>
    //     </div>
    //   ),
    //   cell: ({ row }) => (
    //     <div className="font-medium text-gray-900">
    //       {row.index + 1}
    //     </div>
    //   ),
    //   size: 60,
    // },
    {
      id: "customer_name",
      accessorKey: "customer_name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <User className="mr-2 h-4 w-4 text-blue-600" />
          Customer Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-blue-600" />
          </div>
          <span className="font-medium text-gray-900">{row.getValue("customer_name")}</span>
        </div>
      ),
    },
    {
      id: "delivery_challan",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Package className="mr-2 h-4 w-4 text-green-600" />
          Delivery Challan
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "delivery_challan",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <FileText className="w-4 h-4 text-green-600" />
          <span className="text-gray-700 font-mono text-sm">
            {row.getValue("delivery_challan") || "-"}
          </span>
        </div>
      ),
    },
    {
      id: "proposed_delivery_date",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Calendar className="mr-2 h-4 w-4 text-purple-600" />
          Proposed Delivery
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "proposed_delivery_date",
      cell: ({ row }) => {
        const date = row.getValue("proposed_delivery_date") as string;
        return (
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-purple-600" />
            <span className="text-gray-700">
              {date ? new Date(date).toLocaleDateString() : "-"}
            </span>
          </div>
        );
      },
    },
    {
      id: "date",
      accessorKey: "date",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Calendar className="mr-2 h-4 w-4 text-orange-600" />
          Order Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const date = row.getValue("date") as string;
        return (
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-orange-600" />
            <span className="text-gray-700">
              {date ? new Date(date).toLocaleDateString() : "-"}
            </span>
          </div>
        );
      },
    },
    {
      id: "status",
      header: () => (
        <div className="flex items-center space-x-2 font-semibold text-gray-700">
          <span>Status</span>
        </div>
      ),
      cell: () => (
        <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-green-200">
          Closed
        </Badge>
      ),
    },
  ] as ColumnDef<ClosedOrder>[];
};