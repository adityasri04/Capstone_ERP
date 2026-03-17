import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AdvanceLedgerTable } from "@/components/tables/advanceLedgerTable";
import { AdvanceLedger } from "@/types/payroll";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/lib/utils";
import { getEmployees, getAdvanceLedger, createAdvanceLedger } from "@/lib/api";
import { toast } from "sonner";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";
import {
  HRMS_FORM_ACTIONS_CLASS,
  HRMS_FORM_GRID_CLASS,
  HRMS_FORM_SECTION_GAP_CLASS,
  HRMS_FORM_SECTION_SUBHEADING_CLASS,
  HRMS_FORM_SELECT_CLASS,
} from "@/components/hrms/formStyles";
import { HRMS_FORM_ACTION_BUTTON_CLASS } from "@/components/hrms/formLayout";
import { IndianRupee, FileSpreadsheet } from "lucide-react";

export default function AddAdvanceLedger() {
  const navigate = useNavigate();
  const [employeeId, setEmployeeId] = useState("");
  const [dateOfAdvance, setDateOfAdvance] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [fixedInstallment, setFixedInstallment] = useState("");
  const [employees, setEmployees] = useState<Array<{ id: string; name: string }>>([]);
  const [existingAdvances, setExistingAdvances] = useState<AdvanceLedger[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadEmployees();
    loadExistingAdvances();
  }, []);

  const loadEmployees = async () => {
    try {
      const data = await getEmployees();
      setEmployees((data || []).map((emp: any) => ({ id: emp.id, name: emp.name })));
    } catch (error) {
      console.error("Error loading employees:", error);
    }
  };

  const loadExistingAdvances = async () => {
    try {
      const data = await getAdvanceLedger();
      setExistingAdvances(data || []);
    } catch (error) {
      console.error("Error loading advance ledger:", error);
    }
  };

  const columns: ColumnDef<AdvanceLedger>[] = [
    {
      accessorKey: "employee_name",
      header: "Employee Name",
      cell: ({ row }) => <div className="font-medium">{row.getValue("employee_name")}</div>,
    },
    {
      accessorKey: "date_of_advance",
      header: "Date of Advance",
      cell: ({ row }) => formatDate(row.getValue("date_of_advance")),
    },
    {
      accessorKey: "total_amount",
      header: "Total Amount",
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("total_amount"));
        const formatted = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
        }).format(amount);
        return <div>{formatted}</div>;
      },
    },
    {
      accessorKey: "fixed_installment",
      header: "Fixed Installment",
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("fixed_installment"));
        const formatted = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
        }).format(amount);
        return <div>{formatted}</div>;
      },
    },
    {
      accessorKey: "outstanding_balance",
      header: "Outstanding Balance",
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("outstanding_balance"));
        const formatted = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
        }).format(amount);
        return <div className="font-semibold text-orange-600">{formatted}</div>;
      },
    },
  ];

  const handleAddLedger = async () => {
    if (!employeeId || !dateOfAdvance || !totalAmount || !fixedInstallment) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      await createAdvanceLedger({
        employee_id: employeeId,
        date_of_advance: dateOfAdvance,
        total_amount: Number(totalAmount),
        fixed_installment: Number(fixedInstallment),
        outstanding_balance: Number(totalAmount),
      });
      toast.success("Advance ledger entry created successfully");
      setEmployeeId("");
      setDateOfAdvance("");
      setTotalAmount("");
      setFixedInstallment("");
      await loadExistingAdvances();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to create advance ledger entry");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/hrms/payroll");
  };

  return (
    <HrmsFormPage
      icon={<IndianRupee className="h-6 w-6" strokeWidth={1.8} />}
      title="Add Advance Ledger"
      subtitle="Capture a new employee advance and review current balances"
    >
      <div className={HRMS_FORM_SECTION_GAP_CLASS}>
        <HrmsFormSection
          icon={<IndianRupee className="h-5 w-5" strokeWidth={1.8} />}
          title="Advance Details"
          subtitle="Fill in the loan amount, schedule, and effective date"
          tone="green"
        >
          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
            <div className="space-y-2">
              <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Employee Name</p>
              <Select value={employeeId} onValueChange={setEmployeeId}>
                <SelectTrigger className={HRMS_FORM_SELECT_CLASS}>
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Date of Advance</p>
              <Input type="date" value={dateOfAdvance} onChange={(e) => setDateOfAdvance(e.target.value)} />
            </div>

            <div className="space-y-2">
              <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Total Advance Amount (₹)</p>
              <Input
                type="number"
                placeholder="Enter amount"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Fixed Monthly Installment (₹)</p>
              <Input
                type="number"
                placeholder="Enter installment"
                value={fixedInstallment}
                onChange={(e) => setFixedInstallment(e.target.value)}
              />
            </div>
          </div>

          <div className={HRMS_FORM_ACTIONS_CLASS}>
            <Button
              type="button"
              variant="outline"
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#d7dcf0] bg-white px-5 py-2.5 text-sm font-semibold text-[#2f4aff] shadow-[0_8px_20px_-18px_rgba(63,76,125,0.25)] transition hover:bg-[#f3f5ff]"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className={HRMS_FORM_ACTION_BUTTON_CLASS}
              onClick={handleAddLedger}
              disabled={loading}
            >
              Add Ledger Entry
            </Button>
          </div>
        </HrmsFormSection>

        <HrmsFormSection
          icon={<FileSpreadsheet className="h-5 w-5" strokeWidth={1.8} />}
          title="Existing Advances"
          subtitle="Review the current advance ledger for this organization"
          tone="slate"
        >
          <AdvanceLedgerTable columns={columns} data={existingAdvances} isLoading={loading} />
        </HrmsFormSection>
      </div>
    </HrmsFormPage>
  );
}
