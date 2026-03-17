import { ArrowUpDown, Trash2, UserCheck, Gauge, PlaneTakeoff, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { DailyAttendance } from "@/types/hrms";
import { HRMS_ACTION_DANGER } from "@/components/hrms/tableStyles";
import { CalendarDays, LogIn, LogOut, UserRound, Clock4, Timer } from "lucide-react";

export const dailyCols = (_onEditClick: (id: string) => void, onDeleteClick: (id: string) => void) => {
  const formatTimeCell = (value: any) => {
    if (value === null || value === undefined) return "";
    const raw = String(value).trim();
    if (!raw) return "";
    if (raw.includes(":")) {
      const parts = raw.split(":");
      if (parts.length >= 2) {
        const [hours, minutes] = parts;
        const h = Number(hours);
        const m = Number(minutes);
        if (!Number.isNaN(h) && !Number.isNaN(m)) {
          return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
        }
      }
    }
    return raw;
  };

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
      accessorKey: "employee_name",
      header: ({ column }) => buildSortableHeader(column, "Customer Name", UserRound, "text-[#3553ff]"),
    },
    {
      id: "date",
      accessorKey: "date",
      header: ({ column }) => buildSortableHeader(column, "Date", CalendarDays, "text-[#8b5cf6]"),
    },
    {
      id: "status",
      accessorKey: "status",
      header: ({ column }) => buildSortableHeader(column, "Status", UserCheck, "text-[#0ea5e9]"),
    },
    {
      id: "shiftType",
      accessorKey: "shift_type",
      header: ({ column }) => buildSortableHeader(column, "Shift Type", Gauge, "text-[#6366f1]"),
    },
    {
      id: "scheduledInTime",
      accessorFn: (row: any) =>
        formatTimeCell(row.scheduled_in ?? row.scheduledIn ?? row.scheduled_in_time ?? row.scheduledInTime),
      header: ({ column }) => buildSortableHeader(column, "Scheduled In", Clock4, "text-[#f59e0b]"),
      cell: ({ getValue }) => {
        const value = getValue();
        return <span>{value ? String(value) : "-"}</span>;
      },
    },
    {
      id: "scheduledOutTime",
      accessorFn: (row: any) =>
        formatTimeCell(row.scheduled_out ?? row.scheduledOut ?? row.scheduled_out_time ?? row.scheduledOutTime),
      header: ({ column }) => buildSortableHeader(column, "Scheduled Out", Clock, "text-[#fb7185]"),
      cell: ({ getValue }) => {
        const value = getValue();
        return <span>{value ? String(value) : "-"}</span>;
      },
    },
    {
      id: "actualInTime",
      accessorFn: (row: any) =>
        formatTimeCell(row.actual_in ?? row.actualIn ?? row.actual_in_time ?? row.actualInTime),
      header: ({ column }) => buildSortableHeader(column, "Actual In", LogIn, "text-[#22c55e]"),
      cell: ({ getValue }) => {
        const value = getValue();
        return <span>{value ? String(value) : "-"}</span>;
      },
    },
    {
      id: "actualOutTime",
      accessorFn: (row: any) =>
        formatTimeCell(row.actual_out ?? row.actualOut ?? row.actual_out_time ?? row.actualOutTime),
      header: ({ column }) => buildSortableHeader(column, "Actual Out", LogOut, "text-[#ef4444]"),
      cell: ({ getValue }) => {
        const value = getValue();
        return <span>{value ? String(value) : "-"}</span>;
      },
    },
    {
      id: "otHours",
      header: ({ column }) => buildSortableHeader(column, "OT Hours", Timer, "text-[#f97316]"),
      accessorKey: "ot_hours",
    },
    {
      id: "tourOtHours",
      header: ({ column }) => buildSortableHeader(column, "Tour OT Hours", PlaneTakeoff, "text-[#3b82f6]"),
      accessorKey: "tour_ot_hours",
    },
    {
  id: "actions",
  header: "Actions",
  cell: ({ row }) => {
    const employee = row.original;
    return (
          <div className="text-right flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              className={HRMS_ACTION_DANGER}
              onClick={(e) => {
                e.stopPropagation();
                onDeleteClick(String(employee.id));
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
    );
  },
},

  ] as ColumnDef<DailyAttendance>[];
};
