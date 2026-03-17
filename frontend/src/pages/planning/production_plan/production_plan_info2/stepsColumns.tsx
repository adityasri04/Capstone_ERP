import { ArrowUpDown, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";

interface Step {
  id: string | number;
  steps: string;
  name: string;
  description?: string;
  status?: string;
  inhouse?: 'Yes' | 'No';
  parameter_qty?: number;
  uom?: string;
}

export const stepsColumns = (
  onDeleteClick: (id: string) => void,
  deleteLoading: { [key: string]: boolean } = {}
): ColumnDef<Step>[] => {
  return [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => row.index + 1,
    },
    {
      id: "steps",
      accessorKey: "steps",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Step No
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
      id: "parameter_qty",
      accessorKey: "parameter_qty",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Quantity
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => `${row.original.parameter_qty || 0} ${row.original.uom || ''}`,
    },
    {
      id: "inhouse",
      accessorKey: "inhouse",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Location
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => row.original.inhouse === 'Yes' ? 'In-house' : 'External',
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
      cell: ({ row }) => {
        const stepId = String(row.original.id);
        const isDeleting = deleteLoading[stepId];
        
        return (
          <div className="text-right flex justify-end gap-2">
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={() => onDeleteClick(stepId)}
              disabled={isDeleting}
              title="Delete Step"
              className="px-2 py-1 h-8" // Make the button smaller
            >
              {isDeleting ? (
                <>
                  <Loader2 size={16} className="mr-1 animate-spin" /> Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={16} className="mr-1" /> Delete
                </>
              )}
            </Button>
          </div>
        );
      },
    },
  ];
};