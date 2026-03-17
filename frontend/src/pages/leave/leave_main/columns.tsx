import { ArrowUpDown, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Leave } from "@/types/hrms";

export const columns = (onEditClick: (id: string) => void, onDeleteClick: (id: string) => void) => {
  return [
    {
      id: "index",
      header: "Id",
      cell: ({ row }) => row.index + 1,
    },
    {
      id: "employee",
      accessorKey: "employee",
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
      id: "days",
      accessorKey: "days",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Days
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      id: "startDate",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Start Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "startDate",
    },
    {
      id: "endDate",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          End Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "endDate",
    },
    
    {
  id: "actions",
  header: "Actions",
  cell: ({ row }) => {
    const leave = row.original as Leave;
    return (
      <div className="text-right flex justify-end gap-2">
        <Button variant="outline" size={"sm"} onClick={(e) => {
          e.stopPropagation(); // Stop the click from bubbling to the row
          onEditClick(String(leave.id));
        }}>
          Edit
        </Button>
        <Button variant="outline" size="sm" onClick={(e) => {
          e.stopPropagation();
          onDeleteClick(String(leave.id));
        }}>
          <Trash2 size={16} color="red" />
        </Button>
      </div>
    );
  },
},

  ] as ColumnDef<Leave>[];
};
