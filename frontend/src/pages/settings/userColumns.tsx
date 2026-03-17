import { ArrowUpDown, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";

export const userColumns = (
  onEditClick: (id: string) => void,
  onDeleteClick: (id: string) => void,
) => {
  return [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => row.index + 1,
    },
    {
      id: "name",
      header: "Name",
      accessorKey: "name",
    },
    {
      id: "email",
      accessorKey: "email",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Email
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      id: "role_name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Role
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "role_name",
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="text-right flex justify-end gap-2">
          <Button variant="outline" size={"sm"} onClick={() => onEditClick(row.original.id)}>
            Edit
          </Button>
          <Button variant="outline" size="sm" onClick={() => onDeleteClick(row.original.id)}>
            <Trash2 size={16} color="red" />
          </Button>
        </div>
      ),
    },
  ] as ColumnDef<User>[];
};
