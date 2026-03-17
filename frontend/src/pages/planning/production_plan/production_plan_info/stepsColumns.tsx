import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";

// Define the Product type to match our data structure
interface Product {
  id: string;
  group: string;
  name: string;
  quantity?: number;
  product_item_id?: number;
  hasExistingPlan?: boolean;
  plan_status?: string;
}

export const stepsColumns = (_onProductClick: (id: string) => void): ColumnDef<Product>[] => {
  return [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => row.index + 1,
    },
    {
      id: "group",
      accessorKey: "group",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Group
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
      id: "quantity",
      accessorKey: "quantity",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Quantity
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => row.original.quantity || "N/A",
    },
    {
      id: "planStatus",
      header: "Plan Status",
      cell: ({ row }) => {
        if (!row.original.hasExistingPlan) {
          return "No Plan";
        }
        return row.original.plan_status === "Yes" ? "Completed" : "In Progress";
      },
    },
    
  ];
};