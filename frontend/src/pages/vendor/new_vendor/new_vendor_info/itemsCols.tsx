import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Vendor } from "@/types/vendor";

export const itemsCols = (_onEditClick: (id: string) => void, _onDeleteClick: (id: string) => void) => {
  return [
    {
      id: "index",
      header: "Id",
      cell: ({ row }) => row.index + 1,
    },
    {
      id: "item_code",
      accessorKey: "item_code",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Item Code
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      id: "name",
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      id: "purchase_rate",
      
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Rate (₹)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "rate",
    },
    {
      id: "category",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Item Category
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "item_category",
    },
    {
      id: "moq",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          MOQ
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "moq",
    },
    {
      id: "unit_of_measurement",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          UOM
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "uom",
    },
    {
      id: "item_quality",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Item Quality
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "item_quality",
    },
    // {
    //   id: "item_type",
    //   header: ({ column }) => (
    //     <Button
    //       variant="ghost"
    //       className="p-0 py-0"
    //       onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    //     >
    //       ITEM TYPE
    //       <ArrowUpDown className="ml-2 h-4 w-4" />
    //     </Button>
    //   ),
    //   accessorKey: "item_type",
    // },
  ] as ColumnDef<Vendor>[];
};
