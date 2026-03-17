import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";

interface ActivityRow {
  id: string;
  item_name: string;
  activities: Array<{ activity_number: number; activity_name: string }>;
  activity_count: number;
}

export const columns = (onEditClick: (id: string) => void, onDeleteClick: (id: string) => void) => {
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
            Step Name
          </div>
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center">
          <svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          <span className="font-medium text-gray-700">{row.getValue("item_name")}</span>
        </div>
      ),
    },
    {
      id: "activity_count",
      accessorKey: "activity_count",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Activities Count
          </div>
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {row.getValue("activity_count")} activities
          </span>
        </div>
      ),
    },
    {
      id: "activities",
      accessorKey: "activities",
      header: () => (
        <div className="font-semibold text-gray-700">
          Activities
        </div>
      ),
      cell: ({ row }) => {
        const activities = row.getValue("activities") as Array<{ activity_number: number; activity_name: string }>;
        return (
          <div className="space-y-1">
            {activities.slice(0, 3).map((activity) => (
              <div key={activity.activity_number} className="text-sm text-gray-600">
                {activity.activity_number}. {activity.activity_name}
              </div>
            ))}
            {activities.length > 3 && (
              <div className="text-xs text-gray-500 italic">
                +{activities.length - 3} more...
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => (
        <div className="flex items-center justify-center font-semibold text-gray-700">
          <svg className="w-4 h-4 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
          </svg>
          Actions
        </div>
      ),
      cell: ({ row }) => {
        const data = row.original as ActivityRow;
        return (
          <div className="flex justify-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={(e) => {
                e.stopPropagation();
                onEditClick(data.id);
              }}
              className="bg-blue-50 border-blue-200 text-gray-700 hover:bg-blue-100 hover:border-blue-300 transition-all duration-200 shadow-sm"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={(e) => {
                e.stopPropagation();
                onDeleteClick(data.id);
              }}
              className="bg-red-50 border-red-200 text-gray-700 hover:bg-red-100 hover:border-red-300 transition-all duration-200 shadow-sm"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete
            </Button>
          </div>
        );
      },
    },
  ] as ColumnDef<ActivityRow>[];
};