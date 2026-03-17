import { ArrowUpDown, User, MapPin, FileText, Calendar, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Invoice } from "@/types/crm_invoice";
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
      id: "invoiceNo",
      accessorKey: "invoiceNo",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <FileText className="mr-2 h-4 w-4 text-blue-600" />
          Invoice No.
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <span className="font-mono font-medium text-gray-900">{row.getValue("invoiceNo") || "-"}</span>
        </div>
      ),
    },
    {
      id: "customerName",
      accessorKey: "customerName",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <User className="mr-2 h-4 w-4 text-green-600" />
          Customer Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-green-600" />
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
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <MapPin className="mr-2 h-4 w-4 text-red-600" />
          Address
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-red-600" />
          <span className="text-gray-700 text-sm">{row.getValue("address") || "-"}</span>
        </div>
      ),
    },
    {
      id: "customerGstin",
      accessorKey: "customerGstin",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Hash className="mr-2 h-4 w-4 text-purple-600" />
          Customer GSTIN
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Hash className="w-4 h-4 text-purple-600" />
          <span className="text-gray-700 font-mono text-sm">{row.getValue("customerGstin") || "-"}</span>
        </div>
      ),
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
          Date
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
      id: "type",
      accessorKey: "type",
      header: () => (
        <div className="flex items-center space-x-2 font-semibold text-gray-700">
          <span>Type</span>
        </div>
      ),
      cell: ({ row }) => {
        const type = row.getValue("type") as string;
        const typeColors: { [key: string]: string } = {
          manufacturing: "bg-blue-100 text-blue-700 border-blue-200",
          service: "bg-green-100 text-green-700 border-green-200",
          trading: "bg-purple-100 text-purple-700 border-purple-200",
        };
        return (
          <Badge className={`${typeColors[type] || "bg-gray-100 text-gray-700 border-gray-200"} hover:${typeColors[type]} capitalize`}>
            {type || "Unknown"}
          </Badge>
        );
      },
    },
  ] as ColumnDef<Invoice>[];
};