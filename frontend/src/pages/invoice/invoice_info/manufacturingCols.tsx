import { ArrowUpDown, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";

export const manufacturingColumns = (_onEditClick: (id: string) => void, onDeleteClick: (id: string) => void) => {
  return [
    {
      id: "index",
      header: () => <div className="font-semibold text-gray-700">Id</div>,
      cell: ({ row }) => row.index + 1,
    },
    {
      id: "item_name",
      accessorKey: "item_name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Description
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
          className="p-0 py-0 font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Quantity
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      id: "hsn_code",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          HSN Code
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "hsn_code",
    },
    {
      id: "rate",
      accessorKey: "rate",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Rate
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      id: "amount",
      accessorKey: "amount",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Total Amount
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    // {
    //   id: "sgst",
    //   accessorKey: "sgst",
    //   header: ({ column }) => (
    //     <Button
    //       variant="ghost"
    //       className="p-0 py-0"
    //       onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    //     >
    //       SGST
    //       <ArrowUpDown className="ml-2 h-4 w-4" />
    //     </Button>
    //   ),
    // },
    // {
    //   id: "cgst",
    //   accessorKey: "cgst",
    //   header: ({ column }) => (
    //     <Button
    //       variant="ghost"
    //       className="p-0 py-0"
    //       onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    //     >
    //       CGST
    //       <ArrowUpDown className="ml-2 h-4 w-4" />
    //     </Button>
    //   ),
    // },
    // {
    //   id: "igst",
    //   accessorKey: "igst",
    //   header: ({ column }) => (
    //     <Button
    //       variant="ghost"
    //       className="p-0 py-0"
    //       onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    //     >
    //       IGST
    //       <ArrowUpDown className="ml-2 h-4 w-4" />
    //     </Button>
    //   ),
    // },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="text-right flex justify-end gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => window.open(`/crm/sales-order/invoice/invoice-info/items-view/${row.original.id}`, '_blank')}
            className="text-gray-700"
          >
            View
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => window.open(`/crm/sales-order/invoice/invoice-info/items-edit/${row.original.id}`, '_blank')}
            className="text-gray-700"
          >
            Edit
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onDeleteClick(String(row.original.id))}
            className="text-gray-700"
          >
            <Trash2 size={16} />
          </Button>
        </div>
      ),
    },
  ] as ColumnDef<any>[];
};
