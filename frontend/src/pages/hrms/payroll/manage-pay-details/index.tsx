import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PayDetails } from "@/types/payroll";
import {
  getEmployees,
  getEmployeeById,
  getPayDetailsByEmployeeId,
  createOrUpdatePayDetails,
  getAdvanceLedger,
  getPayrollEmployees,
  getPayrollLabour,
} from "@/lib/api";
import { useEffect } from "react";
import { toast } from "sonner";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";
import {
  HRMS_FORM_ACTIONS_CLASS,
  HRMS_FORM_GRID_CLASS,
  HRMS_FORM_LABEL_CLASS,
  HRMS_FORM_SECTION_GAP_CLASS,
  HRMS_FORM_SECTION_SUBHEADING_CLASS,
  HRMS_FORM_SELECT_CLASS,
} from "@/components/hrms/formStyles";
import { HRMS_FORM_ACTION_BUTTON_CLASS } from "@/components/hrms/formLayout";
import { Settings2, UserRound } from "lucide-react";

export default function ManagePayDetails() {
  const navigate = useNavigate();
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const [payDetails, setPayDetails] = useState<PayDetails | null>(null);
  const [employees, setEmployees] = useState<Array<{ id: string; name: string; employee_name?: string; designation?: string; department?: string }>>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const data = await getEmployees();
      setEmployees((data || []).map((emp: any) => ({ 
        id: emp.id || emp.employee_id, 
        name: emp.name || emp.employee_name || "",
        employee_name: emp.name || emp.employee_name || "",
        designation: emp.designation || "",
        department: emp.department || "",
      })));
    } catch (error) {
      console.error("Error loading employees:", error);
    }
  };

  const loadPayDetails = async (employeeId: string) => {
    setLoading(true);
    try {
      // Fetch full employee details first
      let employeeData: any = null;
      try {
        employeeData = await getEmployeeById(employeeId);
      } catch (err) {
        // Fallback to employees list if getEmployeeById fails
        employeeData = employees.find((e) => e.id === employeeId);
      }

      // Fetch pay details
      let payDetailsData: PayDetails | null = null;
      try {
        payDetailsData = await getPayDetailsByEmployeeId(employeeId);
      } catch (err: any) {
        // If 404, pay details don't exist - we'll create default below
        if (err?.response?.status !== 404 && !err?.response?.data?.message?.includes("not found")) {
          throw err;
        }
      }

      // Fetch payroll snapshot to use as fallback defaults
      let payrollSnapshot: {
        gross_wage: number;
        basic_wage: number;
        epf: number;
        esi: number;
        professional_tax: number;
        penalties: number;
      } | null = null;

      try {
        const designation = String(employeeData?.designation || employeeData?.Designation || "")
          .toLowerCase()
          .trim();

        if (designation.includes("labour") || designation.includes("labor")) {
          const labourPayroll = await getPayrollLabour({ employee_id: employeeId });
          if (Array.isArray(labourPayroll) && labourPayroll.length > 0) {
            const latest = [...labourPayroll].sort((a, b) =>
              String(b.month_year || "").localeCompare(String(a.month_year || "")),
            )[0];
            const wagesPerDay = Number(latest?.wages_per_day || 0);
            const deductions = Number(latest?.deductions || 0);
            payrollSnapshot = {
              gross_wage: wagesPerDay * 26,
              basic_wage: wagesPerDay * 26,
              epf: 0,
              esi: 0,
              professional_tax: 0,
              penalties: deductions,
            };
          }
        } else {
          const employeePayroll = await getPayrollEmployees({ employee_id: employeeId });
          if (Array.isArray(employeePayroll) && employeePayroll.length > 0) {
            const latest = [...employeePayroll].sort((a, b) =>
              String(b.month_year || "").localeCompare(String(a.month_year || "")),
            )[0];
            const salary = Number(latest?.salary || 0);
            const deductions = Number(latest?.deductions || 0);
            payrollSnapshot = {
              gross_wage: salary,
              basic_wage: salary,
              epf: 0,
              esi: 0,
              professional_tax: 0,
              penalties: deductions,
            };
          }
        }
      } catch (err) {
        console.warn("Unable to derive payroll defaults for pay details:", err);
      }

      // Fetch advance ledger for context
      let advances: any[] = [];
      try {
        advances = await getAdvanceLedger({ employee_id: employeeId });
      } catch (err) {
        // Advance may not exist, ignore
      }

      if (payDetailsData) {
        // Update with latest employee data and merge payroll defaults when missing
        const mergedPayDetails: PayDetails = {
          ...payDetailsData,
          employee_name: employeeData?.name || employeeData?.employee_name || payDetailsData.employee_name,
          designation: employeeData?.designation || payDetailsData.designation,
          department: employeeData?.department || payDetailsData.department,
          gross_wage:
            Number(payDetailsData.gross_wage || 0) ||
            payrollSnapshot?.gross_wage ||
            Number(payDetailsData.basic_wage || 0),
          basic_wage:
            Number(payDetailsData.basic_wage || 0) ||
            payrollSnapshot?.basic_wage ||
            Number(payDetailsData.gross_wage || 0),
          epf: Number(payDetailsData.epf || 0) || payrollSnapshot?.epf || 0,
          esi: Number(payDetailsData.esi || 0) || payrollSnapshot?.esi || 0,
          professional_tax:
            Number(payDetailsData.professional_tax || 0) || payrollSnapshot?.professional_tax || 0,
          penalties: Number(payDetailsData.penalties || 0) || payrollSnapshot?.penalties || 0,
        };

        setPayDetails(mergedPayDetails);
      } else {
        // If no pay details exist, create a default structure with employee and payroll data
        const totalAdvance = advances.reduce((sum, a) => sum + (Number(a.outstanding_balance) || 0), 0);
        const fallbackGross = payrollSnapshot?.gross_wage || 0;
        const fallbackBasic = payrollSnapshot?.basic_wage || fallbackGross;

        setPayDetails({
          id: "",
          employee_id: employeeId,
          employee_name: employeeData?.name || employeeData?.employee_name || "",
          designation: employeeData?.designation || "",
          department: employeeData?.department || "",
          gross_wage: fallbackGross,
          total_working_days: 26,
          leaves_taken: 0,
          total_late_marks: 0,
          advance_balance_previous: totalAdvance,
          advance_balance_current: totalAdvance,
          basic_wage: fallbackBasic,
          total_earnings: 0,
          paid_days: 26,
          remaining_leaves: 0,
          epf: payrollSnapshot?.epf || 0,
          esi: payrollSnapshot?.esi || 0,
          professional_tax: payrollSnapshot?.professional_tax || 0,
          penalties: payrollSnapshot?.penalties || 0,
          total_deductions: 0,
          net_salary: 0,
          employer_pf_contribution: 0,
        });
      }
    } catch (error: any) {
      console.error("Error loading pay details:", error);
      toast.error(error?.response?.data?.message || "Failed to load pay details");
    } finally {
      setLoading(false);
    }
  };

  const handleEmployeeChange = (employeeId: string) => {
    setSelectedEmployee(employeeId);
    if (employeeId) {
      loadPayDetails(employeeId);
    } else {
      setPayDetails(null);
    }
  };

  const handleSave = async () => {
    if (!payDetails) return;
    try {
      await createOrUpdatePayDetails({
        employee_id: payDetails.employee_id,
        gross_wage: payDetails.gross_wage || payDetails.basic_wage || 0,
        basic_wage: payDetails.basic_wage || 0,
        epf: payDetails.epf || 0,
        esi: payDetails.esi || 0,
        professional_tax: payDetails.professional_tax || 0,
        penalties: payDetails.penalties || 0,
      });
      toast.success("Pay details saved successfully");
      navigate("/hrms/payroll");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to save pay details");
    }
  };

  const labelClass = HRMS_FORM_LABEL_CLASS;
  const cardShellClass =
    "space-y-4 rounded-[18px] border border-[#e4e8f5] bg-white px-5 py-5 shadow-[0_18px_44px_-34px_rgba(63,76,125,0.28)]";

  return (
    <HrmsFormPage
      icon={<Settings2 className="h-6 w-6" strokeWidth={1.8} />}
      title="Manage Pay Details"
      subtitle="Configure default payroll settings that feed payslip generation"
    >
      <div className={HRMS_FORM_SECTION_GAP_CLASS}>
        <HrmsFormSection
          icon={<UserRound className="h-5 w-5" strokeWidth={1.8} />}
          title="Select Employee"
          subtitle="Choose the employee whose payroll defaults you want to review or edit"
        >
          <div className="space-y-5 max-w-xl">
            <div className="space-y-2">
              <label className={labelClass}>Employee</label>
              <Select value={selectedEmployee} onValueChange={handleEmployeeChange}>
                <SelectTrigger className={HRMS_FORM_SELECT_CLASS}>
                  <SelectValue placeholder="Select an employee" />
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

            {loading ? (
              <div className="rounded-[16px] border border-[#d7dcf0] bg-[#eef1ff] px-5 py-3 text-sm font-semibold text-[#3d4db4] shadow-[0_12px_32px_-30px_rgba(63,76,125,0.25)]">
                Loading pay details...
              </div>
            ) : null}
          </div>
        </HrmsFormSection>

        {payDetails ? (
          <HrmsFormSection
            icon={<Settings2 className="h-5 w-5" strokeWidth={1.8} />}
            title="Payroll Defaults"
            subtitle="Review the employee snapshot and adjust wage and deduction parameters"
            tone="purple"
          >
            <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
              <div className={cardShellClass}>
                <div>
                  <h3 className="text-base font-semibold text-[#111a2f]">Employee Snapshot</h3>
                  <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>
                    The profile data that accompanies every generated payslip
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-2">
                    <label className={labelClass}>Name of the Employee</label>
                    <Input value={payDetails.employee_name} className="disabled:bg-[#edf0fb]" disabled />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Employee ID</label>
                    <Input value={payDetails.employee_id} className="disabled:bg-[#edf0fb]" disabled />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Designation</label>
                    <Input value={payDetails.designation || "-"} className="disabled:bg-[#edf0fb]" disabled />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Department</label>
                    <Input value={payDetails.department || "-"} className="disabled:bg-[#edf0fb]" disabled />
                  </div>
                </div>
              </div>

              <div className={cardShellClass}>
                <div>
                  <h3 className="text-base font-semibold text-[#111a2f]">Compensation & Deductions</h3>
                  <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>
                    Update default wage and deduction components used across payslips
                  </p>
                </div>

                <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
                  <div className="space-y-2">
                    <label className={labelClass}>Basic Wage (₹)</label>
                    <Input
                      type="number"
                      value={payDetails.basic_wage}
                      onChange={(e) =>
                        setPayDetails({ ...payDetails, basic_wage: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Gross Wage (₹)</label>
                    <Input
                      type="number"
                      value={payDetails.gross_wage || 0}
                      onChange={(e) =>
                        setPayDetails({ ...payDetails, gross_wage: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>EPF (₹)</label>
                    <Input
                      type="number"
                      value={payDetails.epf}
                      onChange={(e) => setPayDetails({ ...payDetails, epf: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>ESI (₹)</label>
                    <Input
                      type="number"
                      value={payDetails.esi}
                      onChange={(e) => setPayDetails({ ...payDetails, esi: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Professional Tax (₹)</label>
                    <Input
                      type="number"
                      value={payDetails.professional_tax}
                      onChange={(e) =>
                        setPayDetails({ ...payDetails, professional_tax: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Penalties (₹)</label>
                    <Input
                      type="number"
                      value={payDetails.penalties}
                      onChange={(e) => setPayDetails({ ...payDetails, penalties: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className={HRMS_FORM_ACTIONS_CLASS}>
              <Button
                type="button"
                variant="outline"
                className="inline-flex items-center gap-2 rounded-[10px] border border-[#d7dcf0] bg-white px-5 py-2.5 text-sm font-semibold text-[#2f4aff] shadow-[0_8px_20px_-18px_rgba(63,76,125,0.25)] transition hover:bg-[#f3f5ff]"
                onClick={() => navigate("/hrms/payroll")}
              >
                Cancel
              </Button>
              <Button type="button" className={HRMS_FORM_ACTION_BUTTON_CLASS} onClick={handleSave}>
                Save Changes
              </Button>
            </div>
          </HrmsFormSection>
        ) : null}
      </div>
    </HrmsFormPage>
  );
}
