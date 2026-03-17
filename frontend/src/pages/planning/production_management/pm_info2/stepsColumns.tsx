import { ArrowUpDown, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";

export const stepsColumns = (onDeleteClick: (id: string) => void) => {
  return [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => row.index + 1,
    },
    {
      id: "step",
      accessorKey: "step",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Step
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
      id: "status",
      accessorKey: "status",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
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