import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { CompletedItem } from "@/types/quality_management";
import { Badge } from "@/components/ui/badge";

export const columns = (
  _onViewClick: (id: string) => void, 
  _onDeleteClick: (id: string) => void
): ColumnDef<CompletedItem>[] => {
  return [
    {
      id: "item_name",
      accessorKey: "item_name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            Item Name
          </div>
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center">
          <svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          <span className="font-medium text-green-700">{row.getValue("item_name")}</span>
        </div>
      ),
    },
    {
      id: "item_code",
      accessorKey: "item_code",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
            Item Code
          </div>
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center">
          <svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
          </svg>
          <span className="font-mono text-sm text-purple-700">{row.getValue("item_code")}</span>
        </div>
      ),
    },
    {
      id: "quality_status",
      header: () => (
        <div className="flex items-center font-semibold text-gray-700">
          <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Quality Check Status
        </div>
      ),
      cell: ({ row }) => {
        const hasQualityCheck = row.original.has_quality_check;
        const qualityId = row.original.quality_id;
        
        if (qualityId) {
          return (
            <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200 font-medium">
              Parameters Defined
            </Badge>
          );
        } else if (hasQualityCheck) {
          return (
            <Badge variant="outline" className="bg-yellow-50 text-yellow-600 border-yellow-200 font-medium">
              Parameters Available
            </Badge>
          );
        } else {
          return (
            <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200 font-medium">
              No Parameters Defined
            </Badge>
          );
        }
      },
    },
    // {
    //   id: "actions",
    //   header: "Actions",
    //   cell: ({ row }) => {
    //     const item = row.original;
    //     const actionId = item.quality_id ? 
    //       item.quality_id.toString() : 
    //       `new/${item.product_item_id}`;

    //     return (
    //       <div className="text-right flex justify-end">
    //         <Button 
    //           variant="outline" 
    //           size="sm" 
    //           className="bg-blue-50 hover:bg-blue-100 text-blue-600"
    //           onClick={(e) => {
    //             e.stopPropagation();
    //             onViewClick(actionId);
    //           }}
    //         >
    //           <Eye className="h-4 w-4 mr-2" /> View
    //         </Button>
    //       </div>
    //     );
    //   },
    // },
  ];
};