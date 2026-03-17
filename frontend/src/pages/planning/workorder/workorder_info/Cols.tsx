import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Trash2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export const Cols = (
  onEditClick: (id: string) => void, 
  onDeleteClick: (id: string) => void
): ColumnDef<any>[] => [
  {
    accessorKey: "service_code",
    header: "Code",
  },
  {
    accessorKey: "service_name",
    header: "Name",
  },
  {
    accessorKey: "qty",
    header: "Quantity",
    cell: ({ row }) => {
      return <div className="text-right">{row.original.qty}</div>;
    },
  },
  {
    accessorKey: "unit_price",
    header: "Unit Price",
    cell: ({ row }) => {
      return <div className="text-right">{formatCurrency(row.original.unit_price)}</div>;
    },
  },
  {
    accessorKey: "total_price",
    header: "Total Price",
    cell: ({ row }) => {
      return <div className="text-right">{formatCurrency(row.original.total_price)}</div>;
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      return (
        <div className="text-right flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEditClick(row.original.service_id.toString())}
            className="h-8 w-8 p-0"
          >
           Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDeleteClick(row.original.service_id.toString())}
            className="h-8 w-8 p-0"
          >
            <Trash2 size={16} color="red" />
          </Button>
        </div>
      );
    },
  },
];