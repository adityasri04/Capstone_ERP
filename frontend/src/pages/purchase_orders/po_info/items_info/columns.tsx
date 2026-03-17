import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const columns = (
  onEdit: (itemId: string) => void,
  onDelete: (itemId: string) => void
): ColumnDef<any>[] => [
  {
    accessorKey: "item_name",
    header: "Item Name",
  },
  {
    accessorKey: "material_code",
    header: "Material Code",
  },
  {
    accessorKey: "hsn_code",
    header: "HSN Code",
  },
  {
    accessorKey: "batch_no",
    header: "Batch No.",
  },
  {
    accessorKey: "quantity",
    header: "Quantity",
  },
  {
    accessorKey: "unit_price",
    header: "Unit Price",
    cell: ({ row }) => {
      const price = parseFloat(row.getValue("unit_price") || "0");
      return (
        <div className="text-right font-medium">
          ₹{price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </div>
      );
    },
  },
  {
    accessorKey: "total_per_item",
    header: "Total",
    cell: ({ row }) => {
      const total = parseFloat(row.getValue("total_per_item") || "0");
      return (
        <div className="text-right font-medium">
          ₹{total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const item = row.original;
      const navigate = useNavigate();

      return (
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              // Get the PO ID from the URL
              const poId = window.location.pathname.split('/')[3];
              navigate(`/purchase-order/${poId}/item/${item.item_id}`);
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(item.item_id)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(item.item_id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      );
    },
  },
];