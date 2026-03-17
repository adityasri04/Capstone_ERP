import { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";

interface Entity {
  id: string;
  name: string;
  code: string;
  rights: { [code: string]: boolean };
}

export const columns = (
  onCheckClick: (entity_id: string, right_code: string, state: string | boolean) => void,
) => {
  return [
    {
      id: "name",
      header: "Name",
      accessorKey: "name",
    },
    {
      id: "code",
      header: "Code",
      accessorKey: "code",
    },
    {
      header: "View",
      size: 40,
      cell: ({ row }) => {
        return (
          <Checkbox
            checked={row.getIsSelected() ?? false}
            onCheckedChange={(state) => {
              row.toggleSelected();
              onCheckClick(row.original.id, "VIEW", state);
            }}
          />
        );
      },
    },
    {
      header: "Create",
      size: 40,
      cell: ({ row }) => {
        return (
          <Checkbox
            checked={row.getIsExpanded() ?? false}
            onCheckedChange={(state) => {
              row.toggleExpanded();
              onCheckClick(row.original.id, "CREATE", state);
            }}
          />
        );
      },
    },
    {
      header: "Update",
      size: 40,
      cell: ({ row }) => (
        <Checkbox onCheckedChange={(state) => onCheckClick(row.original.id, "UPDATE", state)} />
      ),
    },
    {
      header: "Delete",
      size: 40,
      cell: ({ row }) => (
        <Checkbox onCheckedChange={(state) => onCheckClick(row.original.id, "DELETE", state)} />
      ),
    },
    ,
  ] as ColumnDef<Entity>[];
};
