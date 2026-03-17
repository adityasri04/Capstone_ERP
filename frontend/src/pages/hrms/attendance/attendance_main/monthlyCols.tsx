import {
  AlarmClock,
  ArrowUpDown,
  Award,
  BarChart3,
  CalendarDays,
  CircleOff,
  Gauge,
  Leaf,
  PercentCircle,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Employee } from "@/types/hrms";
import { HRMS_ACTION_DANGER } from "@/components/hrms/tableStyles";

export const monthlyCols = (
  _handleEditClick: (id: string) => void,
  onDeleteClick: (id: string) => void
) => {
  const badgeHeader = (
    column: any,
    label: string,
    Icon: typeof UserRound,
    iconClass: string,
  ) => (
    <Button
      variant="ghost"
      className="group flex items-center gap-2 rounded-[12px] border border-white/40 bg-white/45 px-3 py-1.5 text-[11px] font-semibold text-slate-600 shadow-[0_14px_28px_-24px_rgba(71,89,255,0.55)] transition hover:border-white/60 hover:bg-white/65 hover:text-slate-700"
      onClick={() => column?.toggleSorting?.(column.getIsSorted() === "asc")}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[13px] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] ring-1 ring-white/70">
        <Icon className={`h-3.5 w-3.5 ${iconClass}`} strokeWidth={1.75} />
      </span>
      <span>{label}</span>
      {column ? (
        <ArrowUpDown className="ml-1 h-3 w-3 text-[#9aa4d0] transition group-hover:text-[#6b79b6]" />
      ) : null}
    </Button>
  );
  return [
    // {
    //   id: "index",
    //   header: () => <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3553ff]"># No.</span>,
    //   cell: ({ row }) => (
    //     <div className="flex justify-center">
    //       <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-b from-[#5f7bff] to-[#4052e8] text-sm font-semibold text-white shadow-[0_10px_20px_-12px_rgba(63,87,255,0.65)]">
    //         {row.index + 1}
    //       </span>
    //     </div>
    //   ),
    //   enableSorting: false,
    //   size: 70,
    //   meta: {
    //     headerClassName: "text-center",
    //     cellClassName: "text-center",
    //   },
    // },
    {
      accessorKey: "employee",
      header: ({ column }) => badgeHeader(column, "Customer Name", UserRound, "text-[#3553ff]"),
      size: 140,
    },
    {
      accessorKey: "totalDays",
      header: ({ column }) => badgeHeader(column, "Total", CalendarDays, "text-[#8b5cf6]"),
      cell: ({ getValue }) => <div className="text-center">{String(getValue())}</div>,
      size: 70,
    },
    {
      accessorKey: "presentDays",
      header: ({ column }) => badgeHeader(column, "Present", Award, "text-[#22c55e]"),
      cell: ({ getValue }) => <div className="text-center">{String(getValue())}</div>,
      size: 70,
    },
    {
      accessorKey: "percentage",
      header: ({ column }) => badgeHeader(column, "Attendance %", PercentCircle, "text-[#0ea5e9]"),
      cell: ({ getValue }) => (
        <div className="text-center">{String(getValue())}%</div>
      ),
      size: 50, // 🔹 Reduced width — super compact
    },
    {
      accessorKey: "score",
      header: ({ column }) => badgeHeader(column, "Score (10)", BarChart3, "text-[#a855f7]"),
      cell: ({ getValue }) => <div className="text-center">{String(getValue())}</div>,
      size: 80,
    },
    {
      accessorKey: "lateMarks",
      header: ({ column }) => badgeHeader(column, "Late", AlarmClock, "text-[#f97316]") ,
      cell: ({ getValue }) => <div className="text-center">{String(getValue())}</div>,
      size: 60,
      meta: { headerClassName: "text-center", cellClassName: "text-center" },
    },
    {
      accessorKey: "lateMarkScore",
      header: ({ column }) => badgeHeader(column, "Late Score", Gauge, "text-[#a855f7]") ,
      cell: ({ getValue }) => <div className="text-center">{String(getValue())}</div>,
      size: 80,
      meta: { headerClassName: "text-center", cellClassName: "text-center" },
    },
    {
      accessorKey: "leaves",
      header: ({ column }) => badgeHeader(column, "Leaves", Leaf, "text-[#22c55e]") ,
      cell: ({ getValue }) => <div className="text-center">{String(getValue())}</div>,
      size: 60,
      meta: { headerClassName: "text-center", cellClassName: "text-center" },
    },
    {
      accessorKey: "leaveScore",
      header: ({ column }) => badgeHeader(column, "Leave Score", Sparkles, "text-[#6366f1]") ,
      cell: ({ getValue }) => <div className="text-center">{String(getValue())}</div>,
      size: 80,
      meta: { headerClassName: "text-center", cellClassName: "text-center" },
    },
    {
      accessorKey: "absentism",
      header: ({ column }) => badgeHeader(column, "Absent", CircleOff, "text-[#ef4444]") ,
      cell: ({ getValue }) => <div className="text-center">{String(getValue())}</div>,
      size: 70,
      meta: { headerClassName: "text-center", cellClassName: "text-center" },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const employee = row.original as Employee;
        return (
          <div className="flex justify-center gap-1">
            {/* <Button
              variant="outline"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={(e) => {
                e.stopPropagation();
                handleEditClick(String(employee.id));
              }}
            >
              Edit
            </Button> */}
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
      size: 120,
    },
  ] as ColumnDef<Employee>[];
};
