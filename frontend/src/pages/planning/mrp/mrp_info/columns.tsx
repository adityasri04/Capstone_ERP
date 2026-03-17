import { ArrowUpDown, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";

interface BomProduct {
  bom_product_id: string;
  product_item_id: number;
  product_quantity: number;
  bom_id: string;
  product_name: string;
  product_description: string;
  item_name: string;
  item_code: string;
  components_count: number;
  allocated_components: number;
  partially_allocated_components: number;
  pending_components: number;
}

export const columns = (onEditClick: (vendor_id: string) => void, onDeleteClick: (vendor_id: string) => void) => {
  return [
    {
      id: "index",
      header: () => <div className="font-semibold text-gray-700">Id</div>,
      cell: ({ row }) => row.index + 1,
    },
    {
      id: "product_name",
      accessorKey: "product_name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Product Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      id: "item_code",
      accessorKey: "item_code",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Item Code
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      id: "product_quantity",
      accessorKey: "product_quantity",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Quantity
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      id: "components_count",
      accessorKey: "components_count",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Components
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      id: "allocation_status",
      header: () => <div className="font-semibold text-gray-700">Allocation Status</div>,
      cell: ({ row }) => {
        const { allocated_components, partially_allocated_components, components_count } = row.original;
        
        if (allocated_components === components_count) {
          return <Badge variant="default" className="bg-green-500">Fully Allocated</Badge>;
        } else if (allocated_components > 0 || partially_allocated_components > 0) {
          return <Badge variant="secondary" className="bg-yellow-500">Partially Allocated</Badge>;
        } else {
          return <Badge variant="destructive">Pending</Badge>;
        }
      },
    },
    {
      id: "actions",
      header: () => <div className="font-semibold text-gray-700">Actions</div>,
      cell: ({ row }) => (
        <div className="text-right flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => onEditClick(row.original.bom_product_id)} className="text-gray-700">
            <Eye size={16} className="mr-1" />
            View Components
          </Button>
          <Button variant="outline" size="sm" onClick={() => onDeleteClick(row.original.bom_product_id)}>
            <Trash2 size={16} color="red" />
          </Button>
        </div>
      ),
    },
  ] as ColumnDef<BomProduct>[];
};
