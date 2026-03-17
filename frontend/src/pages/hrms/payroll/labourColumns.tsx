import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  Eye,
  Pencil,
  UserRound,
  Building2,
  Crown,
  Mail,
  HandCoins,
  PiggyBank,
  IndianRupee,
  Trash2,
} from "lucide-react";
import { PayrollLabour } from "@/types/payroll";
import { HRMS_ACTION_PRIMARY, HRMS_ACTION_DANGER } from "@/components/hrms/tableStyles";

export const labourColumns = (
  onPreview: (id: string) => void,
  onEdit: (id: string) => void,
  onDelete: (id: string) => void
): ColumnDef<PayrollLabour>[] => {
  const headerIcon = (label: string, Icon: typeof UserRound, iconClass: string) => (
    <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
      <Icon className={`h-4 w-4 ${iconClass}`} />
      <span>{label}</span>
    </div>
  );

  return [
  {
    accessorKey: "labour_name",
    header: () => headerIcon("Customer Name", UserRound, "text-[#3553ff]"),
    cell: ({ row }) => <div className="font-medium">{row.getValue("labour_name")}</div>,
  },
  {
    accessorKey: "department",
    header: () => headerIcon("Department", Building2, "text-[#8b5cf6]"),
  },
  {
    accessorKey: "designation",
    header: () => headerIcon("Designation", Crown, "text-[#22c55e]"),
  },
  {
    accessorKey: "email",
    header: () => headerIcon("Email", Mail, "text-[#f97316]"),
  },
  {
    accessorKey: "wages_per_day",
    header: () => headerIcon("Wages/Day", HandCoins, "text-[#0ea5e9]"),
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("wages_per_day"));
      const formatted = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
      }).format(amount);
      return <div>{formatted}</div>;
    },
  },
  {
    accessorKey: "deductions",
    header: () => headerIcon("Deductions", PiggyBank, "text-[#facc15]"),
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("deductions"));
      const formatted = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
      }).format(amount);
      return <div>{formatted}</div>;
    },
  },
  {
    accessorKey: "net_pay",
    header: () => headerIcon("Net Pay", IndianRupee, "text-[#16a34a]"),
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("net_pay"));
      const formatted = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
      }).format(amount);
      return <div className="font-semibold text-green-600">{formatted}</div>;
    },
  },
  {
    id: "actions",
    header: "Action",
    cell: ({ row }) => {
      const labour = row.original;
      return (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className={HRMS_ACTION_PRIMARY}
            onClick={() => onPreview(labour.id)}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Button>
          <Button
            variant="outline"
            size="sm"
            className={HRMS_ACTION_PRIMARY}
            onClick={() => onEdit(labour.id)}
          >
            <Pencil className="h-3.5 w-3.5" />
                    Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            className={HRMS_ACTION_DANGER}
            onClick={() => onDelete(labour.id)}
            disabled={!labour.id}
            title={!labour.id ? "Save this payroll entry before deleting" : undefined}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      );
    },
  },
  ];
};
