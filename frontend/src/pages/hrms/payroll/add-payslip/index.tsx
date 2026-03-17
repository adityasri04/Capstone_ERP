import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  getEmployees,
  getEmployeeById,
  getPayDetailsByEmployeeId,
  getAdvanceLedger,
  createPayslip,
  createPayrollEmployee,
  updatePayrollEmployee,
  getMonthlyAttendances,
  getDailyAttendances,
  getLeaves,
  getPayrollEmployees,
} from "@/lib/api";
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
import { Receipt, CalendarDays, BarChart3, IndianRupee } from "lucide-react";

export default function AddPayslip() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const monthYear = searchParams.get("month_year") || `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
  
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    employee_id: "",
    employee_name: "",
    designation: "",
    department: "",
    gross_wage: 0,
    total_working_days: 26,
    leaves_taken: 0,
    total_late_marks: 0,
    basic_wage: 0,
    total_earnings: 0,
    advance_balance_previous: 0,
    advance_balance_current: 0,
    paid_days: 26,
    remaining_leaves: 0,
    epf: 0,
    esi: 0,
    professional_tax: 0,
    advance_recovery: 0,
    penalties: 0,
    total_deductions: 0,
    net_salary: 0,
    employer_pf_contribution: 0,
  });

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    if (formData.employee_id) {
      loadEmployeeData(formData.employee_id);
    }
  }, [formData.employee_id]);

  const loadEmployees = async () => {
    try {
      const emps = await getEmployees();
      // Filter out labour
      const filtered = emps.filter((e: any) => (e.designation || "").toLowerCase() !== "labour");
      setEmployees(filtered);
    } catch (error: any) {
      toast.error("Failed to load employees");
    }
  };

  const loadEmployeeData = async (employeeId: string) => {
    setLoading(true);
    try {
      // Fetch full employee details
      let employeeData: any = null;
      try {
        employeeData = await getEmployeeById(employeeId);
      } catch (e) {
        // Fallback to employees list if getEmployeeById fails
        if (employees.length === 0) {
          await loadEmployees();
        }
        employeeData = employees.find((e: any) => (e.id || e.employee_id) === employeeId);
      }
      
      if (!employeeData) {
        toast.error("Employee not found");
        return;
      }

      // Fetch pay details
      let payDetails: any = null;
      try {
        payDetails = await getPayDetailsByEmployeeId(employeeId);
      } catch (e) {
        // Pay details may not exist, will use defaults
      }

      // Fetch advance ledger
      let advances: any[] = [];
      let totalAdvance = 0;
      let advanceRecovery = 0;
      try {
        advances = await getAdvanceLedger({ employee_id: employeeId });
        // Calculate total outstanding advance balance
        totalAdvance = advances.reduce((sum, a) => sum + (Number(a.outstanding_balance) || 0), 0);
        // Calculate advance recovery (always positive as it's a deduction)
        advanceRecovery = Math.abs(advances.reduce((sum, a) => sum + (Number(a.fixed_installment) || 0), 0));
      } catch (e) {
        // Advance ledger may not exist
      }

      // Fetch monthly attendance for the selected month
      let monthlyAtt: any = null;
      try {
        const monthlyAtts = await getMonthlyAttendances({ month_year: monthYear });
        monthlyAtt = monthlyAtts.find((a: any) => 
          (a.employee_id || a.employeeId) === employeeId
        );
      } catch (e) {
        // Monthly attendance may not exist
      }

      // Fetch daily attendance for the month to calculate accurate values
      let dailyAtts: any[] = [];
      try {
        const [year, month] = monthYear.split('-');
        const monthStart = new Date(parseInt(year), parseInt(month) - 1, 1);
        const monthEnd = new Date(parseInt(year), parseInt(month), 0);
        
        const allDailyAtts = await getDailyAttendances();
        dailyAtts = allDailyAtts.filter((att: any) => {
          const attDate = new Date(att.date);
          return attDate >= monthStart && attDate <= monthEnd && 
                 (att.employee_id || att.employeeId) === employeeId;
        });
      } catch (e) {
        // Daily attendance may not exist
      }

      // Fetch approved leaves for the month
      let approvedLeaves: any[] = [];
      try {
        const [year, month] = monthYear.split('-');
        const monthStart = `${year}-${month}-01`;
        const monthEnd = `${year}-${month}-${new Date(parseInt(year), parseInt(month), 0).getDate()}`;
        
        const allLeaves = await getLeaves({ 
          status: 'Approved',
          from: monthStart,
          to: monthEnd
        });
        // Filter by employee name (leaves use employee_name, not employee_id)
        const employeeName = employeeData?.name || employeeData?.employee_name || "";
        approvedLeaves = allLeaves.filter((leave: any) => 
          (leave.employee_name || "").toLowerCase() === employeeName.toLowerCase()
        );
      } catch (e) {
        // Leaves may not exist
      }

      // Check for existing payroll employee record for the month
      let existingPayroll: any = null;
      try {
        const payrollRecords = await getPayrollEmployees({ 
          employee_id: employeeId, 
          month_year: monthYear 
        });
        if (payrollRecords && payrollRecords.length > 0) {
          existingPayroll = payrollRecords[0];
        }
      } catch (e) {
        // May not exist
      }

      // Calculate values from various sources
      // Use payroll record salary if exists, otherwise use pay details or employee salary
      const grossWage = existingPayroll?.salary || payDetails?.gross_wage || employeeData?.salary || 0;
      const basicWage = payDetails?.basic_wage || grossWage;

      // Calculate attendance metrics
      let totalWorkingDays = 26; // Default
      let presentDays = 0;
      let leavesTaken = 0;
      let lateMarks = 0;
      let remainingLeaves = 0;

      // If monthly attendance exists, use it
      if (monthlyAtt) {
        totalWorkingDays = monthlyAtt?.total_days || monthlyAtt?.totalDays || 26;
        presentDays = monthlyAtt?.present_days || monthlyAtt?.presentDays || 0;
        leavesTaken = monthlyAtt?.leaves || monthlyAtt?.leavesTaken || 0;
        lateMarks = monthlyAtt?.late_marks || monthlyAtt?.lateMarks || 0;
        remainingLeaves = monthlyAtt?.remaining_leaves || monthlyAtt?.remainingLeaves || 0;
      } else if (dailyAtts.length > 0) {
        // Calculate from daily attendance
        const uniqueDates = new Set(dailyAtts.map((d: any) => d.date));
        totalWorkingDays = uniqueDates.size || 26;
        
        // Count present days (status is Present or has actual_in time)
        presentDays = dailyAtts.filter((d: any) => 
          d.status === 'Present' || (d.actual_in && d.status !== 'Absent' && d.status !== 'On Leave')
        ).length;

        // Count leaves from approved leaves (more accurate than daily attendance status)
        const leaveDates = new Set();
        approvedLeaves.forEach((l: any) => {
          const startDate = l.start_date;
          const endDate = l.end_date;
          if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            // Add all dates between start and end (inclusive)
            for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
              leaveDates.add(d.toISOString().split('T')[0]);
            }
          } else if (startDate) {
            leaveDates.add(startDate.split('T')[0]);
          }
        });
        
        // Also count from daily attendance if marked as On Leave
        const dailyLeaveCount = dailyAtts.filter((d: any) => 
          d.status === 'On Leave' || d.status === 'on leave'
        ).length;
        
        // Use approved leaves count (more accurate) or daily leave count
        leavesTaken = leaveDates.size > 0 ? leaveDates.size : dailyLeaveCount;
        
        // Also use leaves_required from approved leaves if available
        const totalLeavesRequired = approvedLeaves.reduce((sum, l) => 
          sum + (Number(l.leaves_required || l.leavesRequired) || 0), 0
        );
        if (totalLeavesRequired > 0) {
          leavesTaken = Math.max(leavesTaken, totalLeavesRequired);
        }

        // Count late marks (for employees: scheduled_in after 9:00, for labour: after 8:30)
        const isLabour = (employeeData.designation || "").toLowerCase() === "labour";
        const lateMarkThreshold = isLabour ? "08:30" : "09:00";
        lateMarks = dailyAtts.filter((d: any) => {
          if (!d.scheduled_in || d.status === 'Absent' || d.status === 'On Leave') return false;
          const scheduledTime = d.scheduled_in.split('T')[1]?.split(':') || d.scheduled_in.split(':');
          const actualTime = d.actual_in?.split('T')[1]?.split(':') || d.actual_in?.split(':');
          const thresholdTime = lateMarkThreshold.split(':');
          
          if (actualTime && scheduledTime) {
            const scheduledMinutes = parseInt(scheduledTime[0]) * 60 + parseInt(scheduledTime[1]);
            const actualMinutes = parseInt(actualTime[0]) * 60 + parseInt(actualTime[1]);
            const thresholdMinutes = parseInt(thresholdTime[0]) * 60 + parseInt(thresholdTime[1]);
            return actualMinutes > thresholdMinutes && actualMinutes > scheduledMinutes;
          }
          return false;
        }).length;
      } else {
        // Use approved leaves if available (sum of leaves_required)
        leavesTaken = approvedLeaves.reduce((sum, l) => 
          sum + (Number(l.leaves_required || l.leavesRequired) || 0), 0
        );
      }

      // Calculate paid days (present + leaves)
      const paidDays = (presentDays + leavesTaken) > 0 ? (presentDays + leavesTaken) : totalWorkingDays;

      // Calculate earnings based on paid days
      const totalEarnings = paidDays > 0 && grossWage > 0 ? (paidDays / 26) * grossWage : grossWage;

      // Calculate deductions (proportional to paid days for EPF/ESI)
      const epfBase = payDetails?.epf || 0;
      const esiBase = payDetails?.esi || 0;
      const epf = paidDays > 0 ? (paidDays / 26) * epfBase : epfBase;
      const esi = paidDays > 0 ? (paidDays / 26) * esiBase : esiBase;
      const professionalTax = payDetails?.professional_tax || 0;
      const penalties = payDetails?.penalties || 0;

      // Calculate total deductions (advance recovery is always positive)
      const totalDeductions = epf + esi + professionalTax + advanceRecovery + penalties;
      
      // Calculate net salary
      const netSalary = totalEarnings - totalDeductions;

      // Calculate advance balance dates based on month_year

      // Update form data with all fetched information
      setFormData({
        ...formData,
        employee_name: employeeData?.name || employeeData?.employee_name || "",
        designation: employeeData?.designation || "",
        department: employeeData?.department || "",
        gross_wage: grossWage,
        basic_wage: basicWage,
        total_working_days: totalWorkingDays,
        leaves_taken: leavesTaken,
        total_late_marks: lateMarks,
        total_earnings: totalEarnings,
        advance_balance_previous: totalAdvance,
        advance_balance_current: totalAdvance - advanceRecovery,
        paid_days: paidDays,
        remaining_leaves: remainingLeaves,
        epf: Math.round(epf * 100) / 100, // Round to 2 decimal places
        esi: Math.round(esi * 100) / 100,
        professional_tax: professionalTax,
        advance_recovery: Math.round(advanceRecovery), // Always positive
        penalties: penalties,
        total_deductions: Math.round(totalDeductions * 100) / 100,
        net_salary: Math.round(netSalary * 100) / 100,
        employer_pf_contribution: Math.round(epf * 100) / 100, // Employer matches employee contribution
      });

      toast.success("Employee data loaded successfully");
    } catch (error: any) {
      console.error("Error loading employee data:", error);
      toast.error(error?.response?.data?.message || "Failed to load employee data");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
    const updated = { ...formData, [field]: value };
    
    // Recalculate total deductions when deduction fields change
    if (["epf", "esi", "professional_tax", "advance_recovery", "penalties"].includes(field)) {
      // Ensure advance_recovery is always positive (it's a deduction)
      if (field === "advance_recovery") {
        updated.advance_recovery = Math.abs(Number(value) || 0);
        // Update advance_balance_current accordingly
        updated.advance_balance_current = updated.advance_balance_previous - updated.advance_recovery;
      }
      updated.total_deductions = updated.epf + updated.esi + updated.professional_tax + updated.advance_recovery + updated.penalties;
      updated.net_salary = updated.total_earnings - updated.total_deductions;
    }
    
    // Recalculate total earnings when gross_wage or paid_days change
    if (["gross_wage", "paid_days"].includes(field)) {
      const grossWage = updated.gross_wage || 0;
      const paidDays = updated.paid_days || 26;
      updated.total_earnings = paidDays > 0 && grossWage > 0 ? (paidDays / 26) * grossWage : grossWage;
      updated.net_salary = updated.total_earnings - updated.total_deductions;
    }
    
    // Update advance_balance_current when advance_balance_previous changes
    if (field === "advance_balance_previous") {
      updated.advance_balance_current = (Number(value) || 0) - (updated.advance_recovery || 0);
    }
    
    // Update employer_pf_contribution when epf changes
    if (field === "epf") {
      updated.employer_pf_contribution = Number(value) || 0;
    }
    
    setFormData(updated);
  };

  const handleGeneratePayslip = async () => {
    if (!formData.employee_id) {
      toast.error("Please select an employee");
      return;
    }

    setLoading(true);
    try {
      // Check if payroll employee record exists
      let payrollRecordId: string | null = null;
      try {
        const payrollRecords = await getPayrollEmployees({ 
          employee_id: formData.employee_id, 
          month_year: monthYear 
        });
        if (payrollRecords && payrollRecords.length > 0) {
          payrollRecordId = payrollRecords[0].id;
        }
      } catch (e) {
        // Ignore
      }

      // Create or update payroll employee record
      if (payrollRecordId) {
        // Update existing record
        await updatePayrollEmployee(payrollRecordId, {
          employee_id: formData.employee_id,
          month_year: monthYear,
          salary: formData.total_earnings,
          deductions: formData.total_deductions,
          net_pay: formData.net_salary,
        });
      } else {
        // Create new record
        await createPayrollEmployee({
          employee_id: formData.employee_id,
          month_year: monthYear,
          salary: formData.total_earnings,
          deductions: formData.total_deductions,
          net_pay: formData.net_salary,
        });
      }

      // Create payslip
      await createPayslip({
        employee_id: formData.employee_id,
        month_year: monthYear,
        type: "employee",
        payslip_data: formData,
      });

      toast.success("Payslip generated successfully");
    navigate("/hrms/payroll");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to generate payslip");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate("/hrms/payroll");
  };

  const netPayable = formData.net_salary + formData.employer_pf_contribution;

  const labelClass = HRMS_FORM_LABEL_CLASS;
  const cardShellClass =
    "space-y-5 rounded-[18px] border border-[#e4e8f5] bg-white px-5 py-5 shadow-[0_18px_44px_-34px_rgba(63,76,125,0.28)]";
  const summaryCardClass =
    "rounded-[16px] border border-[#d9dde9] bg-[#f4f6fb] px-5 py-4 shadow-[0_16px_38px_-32px_rgba(63,76,125,0.24)]";

  const [year, month] = monthYear.split('-');
  const prevDate = new Date(parseInt(year), parseInt(month) - 2);
  const lastDayPrevMonth = new Date(prevDate.getFullYear(), prevDate.getMonth() + 1, 0);
  const previousBalanceLabel = `${String(lastDayPrevMonth.getDate()).padStart(2, "0")}/${String(
    lastDayPrevMonth.getMonth() + 1,
  ).padStart(2, "0")}/${lastDayPrevMonth.getFullYear()}`;

  const currDate = new Date(parseInt(year), parseInt(month) - 1);
  const lastDayCurrMonth = new Date(currDate.getFullYear(), currDate.getMonth() + 1, 0);
  const currentBalanceLabel = `${String(lastDayCurrMonth.getDate()).padStart(2, "0")}/${String(
    lastDayCurrMonth.getMonth() + 1,
  ).padStart(2, "0")}/${lastDayCurrMonth.getFullYear()}`;

  return (
    <HrmsFormPage
      icon={<Receipt className="h-6 w-6" strokeWidth={1.8} />}
      title="Add Payslip"
      subtitle="Generate a payslip by combining attendance, advances, and salary data"
    >
      <div className={HRMS_FORM_SECTION_GAP_CLASS}>
        {loading ? (
          <div className="rounded-[18px] border border-[#d7dcf0] bg-[#eef2ff] px-6 py-4 text-sm font-semibold text-[#3d4db4] shadow-[0_16px_38px_-32px_rgba(63,76,125,0.25)]">
            Loading employee data...
          </div>
        ) : null}

        <HrmsFormSection
          icon={<CalendarDays className="h-5 w-5" strokeWidth={1.8} />}
          title="Employee & Attendance Details"
          subtitle="Select the employee and confirm the attendance-driven metrics"
        >
          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
            <div className={cardShellClass}>
              <div>
                <h3 className="text-base font-semibold text-[#111a2f]">Employee Information</h3>
                <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>
                  Choose the employee and verify their core profile values
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className={labelClass}>Select Employee</label>
                  <Select value={formData.employee_id} onValueChange={(value) => handleInputChange("employee_id", value)}>
                    <SelectTrigger className={HRMS_FORM_SELECT_CLASS}>
                      <SelectValue placeholder="Select an employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((emp) => (
                        <SelectItem key={emp.id || emp.employee_id} value={emp.id || emp.employee_id}>
                          {emp.name || emp.employee_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className={labelClass}>Name of the Employee</label>
                  <Input
                    value={formData.employee_name}
                    className="disabled:bg-[#edf0fb]"
                    onChange={(e) => handleInputChange("employee_name", e.target.value)}
                    disabled
                  />
                </div>

                <div className="space-y-2">
                  <label className={labelClass}>Designation</label>
                  <Input
                    value={formData.designation}
                    className="disabled:bg-[#edf0fb]"
                    onChange={(e) => handleInputChange("designation", e.target.value)}
                    disabled
                  />
                </div>

                <div className="space-y-2">
                  <label className={labelClass}>Department</label>
                  <Input
                    value={formData.department}
                    className="disabled:bg-[#edf0fb]"
                    onChange={(e) => handleInputChange("department", e.target.value)}
                    disabled
                  />
                </div>
              </div>

              <div className="space-y-4 border-t border-[#edf0fa] pt-4">
                <div>
                  <h4 className="text-sm font-semibold text-[#111a2f]">Attendance Metrics</h4>
                  <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Fine tune the core attendance inputs</p>
                </div>

                <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
                  <div className="space-y-2">
                    <label className={labelClass}>Basic Wage (₹)</label>
                    <Input
                      type="number"
                      value={formData.gross_wage}
                      onChange={(e) => handleInputChange("gross_wage", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Total Working Days</label>
                    <Input
                      type="number"
                      value={formData.total_working_days}
                      onChange={(e) => handleInputChange("total_working_days", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Leaves Taken</label>
                    <Input
                      type="number"
                      value={formData.leaves_taken}
                      onChange={(e) => handleInputChange("leaves_taken", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Total Late Marks</label>
                    <Input
                      type="number"
                      value={formData.total_late_marks}
                      onChange={(e) => handleInputChange("total_late_marks", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Paid Days</label>
                    <Input
                      type="number"
                      value={formData.paid_days}
                      onChange={(e) => handleInputChange("paid_days", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Remaining Leaves</label>
                    <Input
                      type="number"
                      step="0.5"
                      value={formData.remaining_leaves}
                      onChange={(e) => handleInputChange("remaining_leaves", Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 border-t border-[#edf0fa] pt-4">
                <div>
                  <h4 className="text-sm font-semibold text-[#111a2f]">Earnings Overview</h4>
                  <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Adjust foundational wage calculations</p>
                </div>
                <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-1`}>
                  <div className="space-y-2">
                    <label className={labelClass}>Total Earnings (₹)</label>
                    <Input type="number" value={formData.total_earnings} className="font-semibold" disabled />
                  </div>
                </div>
              </div>
            </div>

            <div className={cardShellClass}>
              <div>
                <h3 className="text-base font-semibold text-[#111a2f]">Advances & Deductions</h3>
                <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>
                  Balance carried forward and monthly deductions that impact payout
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className={labelClass}>Advance Balance as on {previousBalanceLabel} (₹)</label>
                  <Input
                    type="number"
                    value={formData.advance_balance_previous}
                    onChange={(e) => handleInputChange("advance_balance_previous", Number(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Advance Balance as on {currentBalanceLabel} (₹)</label>
                  <Input
                    type="number"
                    value={formData.advance_balance_current}
                    onChange={(e) => handleInputChange("advance_balance_current", Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-4 border-t border-[#edf0fa] pt-4">
                <div>
                  <h4 className="text-sm font-semibold text-[#111a2f]">Statutory Deductions</h4>
                  <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Validate PF, insurance and tax deductions</p>
                </div>
                <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
                  <div className="space-y-2">
                    <label className={labelClass}>EPF (₹)</label>
                    <Input type="number" value={formData.epf} onChange={(e) => handleInputChange("epf", Number(e.target.value))} />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>ESI / Health Insurance (₹)</label>
                    <Input type="number" value={formData.esi} onChange={(e) => handleInputChange("esi", Number(e.target.value))} />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Professional Tax (₹)</label>
                    <Input
                      type="number"
                      value={formData.professional_tax}
                      onChange={(e) => handleInputChange("professional_tax", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Advance Recovery (₹)</label>
                    <Input
                      type="number"
                      value={formData.advance_recovery}
                      onChange={(e) => handleInputChange("advance_recovery", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Penalties (₹)</label>
                    <Input
                      type="number"
                      value={formData.penalties}
                      onChange={(e) => handleInputChange("penalties", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Total Deductions (₹)</label>
                    <Input type="number" value={formData.total_deductions} className="font-semibold" disabled />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Net Salary (₹)</label>
                    <Input type="number" value={formData.net_salary} className="font-semibold" disabled />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Employer PF Contribution (₹)</label>
                    <Input
                      type="number"
                      value={formData.employer_pf_contribution}
                      onChange={(e) => handleInputChange("employer_pf_contribution", Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </HrmsFormSection>

        <HrmsFormSection
          icon={<BarChart3 className="h-5 w-5" strokeWidth={1.8} />}
          title="Payroll Summary"
          subtitle="Review the computed amounts before generating the payslip"
          tone="green"
        >
          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-3`}>
            <div className={`${summaryCardClass} text-[#2d4cff]`}>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#546086]">Total Earnings</p>
              <p className="text-2xl font-semibold">₹{formData.total_earnings.toLocaleString("en-IN")}</p>
              <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Includes paid days & performance adjustments</p>
            </div>
            <div className={`${summaryCardClass} text-[#d26b11]`}>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#546086]">Employer PF Contribution</p>
              <p className="text-2xl font-semibold">₹{formData.employer_pf_contribution.toLocaleString("en-IN")}</p>
              <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Matches the employee statutory deduction</p>
            </div>
            <div className={`${summaryCardClass} text-[#198754]`}>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#546086]">Net Payable Salary</p>
              <p className="text-2xl font-semibold">₹{netPayable.toLocaleString("en-IN")}</p>
              <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Net salary plus employer obligations</p>
            </div>
          </div>

          <div className={HRMS_FORM_ACTIONS_CLASS}>
            <Button
              type="button"
              variant="outline"
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#d7dcf0] bg-white px-5 py-2.5 text-sm font-semibold text-[#2f4aff] shadow-[0_8px_20px_-18px_rgba(63,76,125,0.25)] transition hover:bg-[#f3f5ff]"
              onClick={handleBack}
              disabled={loading}
            >
              Back to Payroll
            </Button>
            <Button
              type="button"
              className={HRMS_FORM_ACTION_BUTTON_CLASS}
              onClick={handleGeneratePayslip}
              disabled={loading}
            >
              <IndianRupee className="h-4 w-4" />
              {loading ? "Generating..." : "Generate Payslip"}
            </Button>
          </div>
        </HrmsFormSection>
      </div>
    </HrmsFormPage>
  );
}
