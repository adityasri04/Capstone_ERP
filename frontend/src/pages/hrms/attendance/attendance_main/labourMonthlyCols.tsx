import {
  Trash2,
  UserRound,
  CalendarDays,
  Hammer,
  PlaneTakeoff,
  PlaneLanding,
  TimerReset,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Employee } from "@/types/hrms";
import { HRMS_ACTION_DANGER } from "@/components/hrms/tableStyles";

export const labourMonthlyCols = (
  _handleEditClick: (id: string) => void,
  onDeleteClick: (id: string) => void
) => {
  const headerBadge = (
    label: string,
    Icon: typeof UserRound,
    iconClass: string,
  ) => (
    <div className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-600">
      <Icon className={`h-4 w-4 ${iconClass}`} />
      <span>{label}</span>
    </div>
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
    //   size: 70,
    //   meta: {
    //     headerClassName: "text-center",
    //     cellClassName: "text-center",
    //   },
    // },
    {
      accessorKey: "employee",
      header: headerBadge("Customer Name", UserRound, "text-[#3553ff]"),
      size: 140,
    },
    {
      accessorKey: "regularDays",
      header: headerBadge("Regular Days", CalendarDays, "text-[#10b981]"),
      cell: ({ getValue }) => (
        <div className="text-center">{String(getValue())}</div>
      ),
      size: 100,
    },
    {
      accessorKey: "otHours",
      header: headerBadge("O/T Hours", Hammer, "text-[#6366f1]"),
      cell: ({ getValue }) => (
        <div className="text-center">{String(getValue())}</div>
      ),
      size: 100,
    },
    {
      accessorKey: "tourDays",
      header: headerBadge("Tour Days", PlaneTakeoff, "text-[#f59e0b]"),
      cell: ({ getValue }) => (
        <div className="text-center">{String(getValue())}</div>
      ),
      size: 100,
    },
    {
      accessorKey: "tourOtHours",
      header: headerBadge("Tour OT Hours", PlaneLanding, "text-[#0ea5e9]"),
      cell: ({ getValue }) => (
        <div className="text-center">{String(getValue())}</div>
      ),
      size: 120,
    },
    {
      accessorKey: "leaves",
      header: headerBadge("Leaves", CalendarDays, "text-[#ef4444]"),
      cell: ({ getValue }) => (
        <div className="text-center">{String(getValue())}</div>
      ),
      size: 80,
    },
    {
      accessorKey: "totalWorkedDays",
      header: headerBadge("Total Worked", TimerReset, "text-[#9333ea]"),
      cell: ({ getValue }) => (
        <div className="text-center font-medium">{String(getValue())}</div>
      ),
      size: 130,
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
