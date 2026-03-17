import { ArrowUpDown, Award, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Licence } from "@/types/licence";

export const licenceCols = (_onEditClick: (id: string) => void, _onDeleteClick: (id: string) => void) => {
  return [
    {
      id: "index",
      header: () => (
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-md">
            #
          </div>
          <span className="font-semibold text-gray-700">ID</span>
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <span className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center text-blue-700 text-xs font-bold border border-blue-200">
            {row.index + 1}
          </span>
        </div>
      ),
    },
    {
      id: "name",
      accessorKey: "certificate_name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 hover:bg-transparent flex items-center space-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Award className="h-4 w-4 text-blue-600" />
          <span className="font-semibold text-gray-700">Licence Name</span>
          <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="font-medium text-gray-900">{row.original.certificate_name}</span>
      ),
    },
    {
      id: "number",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 hover:bg-transparent flex items-center space-x-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <Hash className="h-4 w-4 text-purple-600" />
          <span className="font-semibold text-gray-700">Licence Number</span>
          <ArrowUpDown className="ml-2 h-4 w-4 text-gray-400" />
        </Button>
      ),
      accessorKey: "certificate_number",
      cell: ({ row }) => (
        <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold border border-purple-200 font-mono">
          {row.original.certificate_number}
        </span>
      ),
    },
  ] as ColumnDef<Licence>[];
};
