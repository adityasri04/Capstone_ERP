import { ArrowUpDown, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";

// Helper function to map item types to subsection names
const getItemTypeName = (item: any): string => {
  // Check if we have item_type information
  if (item?.item_type) {
    switch (item.item_type) {
      case 1: return "Raw Materials";
      case 2: return "Packing Materials";
      case 3: return "Internal Consumables";
      case 4: return "Sub Assembly Goods";
      case 5: return "Finished Goods";
      case 6: return "Semi Furnished Goods";
      case 7: return "Packing Materials";
      case 8: return "Packed Goods";
      default: return "Unknown";
    }
  }
  
  // Check if we have group information
  if (item?.group) {
    return item.group;
  }
  
  // Fallback to legacy logic for backward compatibility
  if (item?.rm_pm_item_id) {
    return "Raw Materials";
  }
  
  return "Unknown";
};

export const formulationColumns = (onDeleteClick: (id: string) => void) => {
  return [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => row.index + 1,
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
      id: "amount",
      accessorKey: "quantitly_in_product",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Amount
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => row.original.quantitly_in_product ?? row.getValue("amount"),
    },
    {
      id: "group",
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
      cell: ({ row }) => getItemTypeName(row.original),
    },
    
    
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="text-right flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => onDeleteClick(row.original.id)}>
            <Trash2 size={16} color="red" />
          </Button>
        </div>
      ),
    },
  ] as ColumnDef<User>[];
};