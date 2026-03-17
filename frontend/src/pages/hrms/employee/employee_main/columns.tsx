import {
  ArrowUpDown,
  PenLine,
  Trash2,
  UserRound,
  Building2,
  Phone,
  Mail,
  BriefcaseBusiness,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Employee } from "@/types/hrms";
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
      className="group flex items-center gap-2 rounded-full bg-transparent px-0 py-1 text-sm font-semibold text-slate-600 hover:bg-transparent"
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
      id: "name",
      accessorKey: "name",
      header: ({ column }) => buildSortableHeader(column, "Customer Name", UserRound, "text-[#3553ff]"),
    },
    {
      id: "designation",
      accessorKey: "designation",
      header: ({ column }) => buildSortableHeader(column, "Designation", BriefcaseBusiness, "text-[#7446ff]"),
    },
    {
      id: "department",
      header: ({ column }) => buildSortableHeader(column, "Company Name", Building2, "text-[#8b5cf6]"),
      accessorKey: "department",
    },
    {
      id: "contactNo",
      header: ({ column }) => buildSortableHeader(column, "Contact Number", Phone, "text-[#10b981]"),
      accessorKey: "contactNo",
    },
    {
      id: "email",
      header: ({ column }) => buildSortableHeader(column, "Email ID", Mail, "text-[#f97316]"),
      accessorKey: "email",
    },
    {
  id: "actions",
  header: "Actions",
  cell: ({ row }) => {
    const employee = row.original as Employee;
    return (
      <div className="text-right flex justify-end gap-2">
        <Button
          variant="outline"
          size={"sm"}
          className={HRMS_ACTION_PRIMARY}
          onClick={(e) => {
          e.stopPropagation(); // Stop the click from bubbling to the row
          onEditClick(String(employee.id));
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
          onDeleteClick(String(employee.id));
        }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    );
  },
},

  ] as ColumnDef<Employee>[];
};
