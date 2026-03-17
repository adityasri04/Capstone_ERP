import { ColumnDef } from "@tanstack/react-table";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const roleColumns = (
  onEditClick: (id: string) => void,
  onDeleteClick: (id: string) => void,
) => {
  return [
    {
      id: "name",
      header: "Name",
      accessorKey: "name",
    },
    {
      id: "desc",
      header: "Description",
      accessorKey: "desc",
    },
    {
      id: "actions",
      header: "",
      size: 40,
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
