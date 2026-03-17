import {
  ArrowUpDown,
  CalendarDays,
  CalendarRange,
  PenLine,
  ScrollText,
  Trash2,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Leave } from "@/types/hrms";
import { HRMS_ACTION_DANGER, HRMS_ACTION_PRIMARY } from "@/components/hrms/tableStyles";

export const columns = (onEditClick: (id: string) => void, onDeleteClick: (id: string) => void) => {
  const buildSortableHeader = (
    column: any,
    label: string,
    Icon: typeof UserRound,
    iconClass: string,
  ) => (
    <Button
      variant="ghost"
      className="group flex items-center gap-2 rounded-full bg-transparent px-0 py-1 text-xs font-semibold text-slate-600 hover:bg-transparent"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    >
      <Icon className={`h-4 w-4 ${iconClass}`} />
      <span>{label}</span>
      <ArrowUpDown className="ml-1 h-3 w-3 text-slate-400 transition group-hover:text-slate-500" />
    </Button>
  );
  return [
    // {
    //   id: "index",
    //   header: () => <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3553ff]"># No.</span>,
    //   cell: ({ row }) => (
    //     <div className="flex justify-center">
    //       <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-b from-[#5f7bff] to-[#4052e8] text-sm font-semibold text-white shadow-sm">
    //         {row.index + 1}
    //       </span>
    //     </div>
    //   ),
    //   enableSorting: false,
    //   meta: {
    //     headerClassName: "text-center",
    //     cellClassName: "text-center",
    //   },
    // },
    {
      id: "employee",
      accessorKey: "employee",
      header: ({ column }) => buildSortableHeader(column, "Customer Name", UserRound, "text-[#3553ff]"),
    },
    {
      id: "days",
      accessorKey: "days",
      header: ({ column }) => buildSortableHeader(column, "Days", CalendarRange, "text-[#8b5cf6]"),
    },
    {
      id: "startDate",
      header: ({ column }) => buildSortableHeader(column, "Start Date", CalendarDays, "text-[#22c55e]"),
      accessorKey: "startDate",
    },
    {
      id: "endDate",
      header: ({ column }) => buildSortableHeader(column, "End Date", CalendarDays, "text-[#ef4444]"),
      accessorKey: "endDate",
    },
    {
      id: "reason",
      accessorKey: "reason",
      header: ({ column }) => buildSortableHeader(column, "Reason", ScrollText, "text-[#f97316]"),
    },
    
    {
  id: "actions",
  header: "Actions",
  cell: ({ row }) => {
    const leave = row.original as Leave;
    return (
      <div className="text-right flex justify-end gap-2">
        <Button
          variant="outline"
          size={"sm"}
          className={HRMS_ACTION_PRIMARY}
          onClick={(e) => {
            e.stopPropagation();
            onEditClick(String(leave.id));
          }}
        >
          <PenLine className="h-3.5 w-3.5" />
          Edit
        </Button>
        <Button
          variant="outline"
          size="sm"
          className={HRMS_ACTION_DANGER}
          onClick={(e) => {
            e.stopPropagation();
            onDeleteClick(String(leave.id));
          }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    );
  },
},

  ] as ColumnDef<Leave>[];
};
