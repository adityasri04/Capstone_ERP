import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Licence } from "@/types/licence";

export const licenceCols = (_onEditClick: (id: string) => void, _onDeleteClick: (id: string) => void) => {
  return [
    {
      id: "index",
      header: "Id",
      cell: ({ row }) => row.index + 1,
    },
    {
      id: "name",
      accessorKey: "certificate_name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Licence Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      id: "number",
      
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Licence Number
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "certificate_number",
    },
   
  ] as ColumnDef<Licence>[];
};
