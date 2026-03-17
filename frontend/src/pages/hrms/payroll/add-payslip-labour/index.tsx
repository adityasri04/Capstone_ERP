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
  createPayrollLabour,
  updatePayrollLabour,
  getPayrollLabour,
  getDailyAttendances,
  getMonthlyAttendances,
  getLeaves,
  getPayslips,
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
import { HardHat, CalendarDays, BarChart3, IndianRupee } from "lucide-react";

export default function AddPayslipLabour() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const monthYear = searchParams.get("month_year") || `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
  
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    employee_id: "",
    labour_name: "",
    wages_per_day: 0,
    regular_days: 0,
    regular_wages: 0,
    ot_hours: 0,
    ot_wages: 0,
    tour_days: 0,
    tour_wages: 0,
    tour_ot_hours: 0,
    tour_ot_wages: 0,
    leaves: 0,
    leave_wages: 0,
    total_worked_days: 0,
    total_wages: 0,
    ppf: 0,
    esi: 0,
    professional_tax: 0,
    advance: 0,
    penalties: 0,
    total_deductions: 0,
    advance_start: 0,
    advance_deduced: 0,
    advance_added: 0,
    advance_utilised: 0,
    advance_end: 0,
    net_paid: 0,
  });

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    if (formData.employee_id) {
      loadLabourData(formData.employee_id);
    }
  }, [formData.employee_id]);

  const loadEmployees = async () => {
    try {
      const emps = await getEmployees();
      // Filter only labour
      const filtered = emps.filter((e: any) => (e.designation || "").toLowerCase() === "labour");
      setEmployees(filtered);
    } catch (error: any) {
      toast.error("Failed to load labour employees");
    }
  };

  const loadLabourData = async (employeeId: string) => {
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
        toast.error("Labour employee not found");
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
      let advanceInstallment = 0;
      let advanceAdded = 0;
      try {
        advances = await getAdvanceLedger({ employee_id: employeeId });
        // Calculate total outstanding advance balance
        totalAdvance = advances.reduce((sum, a) => sum + (Number(a.outstanding_balance) || 0), 0);
        // Calculate advance recovery (always positive as it's a deduction)
        advanceInstallment = Math.abs(advances.reduce((sum, a) => sum + (Number(a.fixed_installment) || 0), 0));
        
        // Calculate advance_added: sum of new advances given in the current month
        const [advYear, advMonth] = monthYear.split('-');
        const advMonthStart = new Date(parseInt(advYear), parseInt(advMonth) - 1, 1);
        const advMonthEnd = new Date(parseInt(advYear), parseInt(advMonth), 0);
        
        advanceAdded = advances
          .filter((a: any) => {
            if (!a.date_of_advance) return false;
            const advanceDate = new Date(a.date_of_advance);
            return advanceDate >= advMonthStart && advanceDate <= advMonthEnd;
          })
          .reduce((sum: number, a: any) => sum + (Number(a.total_amount) || 0), 0);
      } catch (e) {
        // Advance ledger may not exist
        console.error("Error fetching advance ledger:", e);
      }

      // Fetch monthly attendance for the selected month (if available)
      let monthlyAtt: any = null;
      try {
        const monthlyAtts = await getMonthlyAttendances({ month_year: monthYear });
        monthlyAtt = monthlyAtts.find((a: any) => 
          (a.employee_id || a.employeeId) === employeeId
        );
      } catch (e) {
        // Monthly attendance may not exist
      }

      // Get daily attendance for the month
      const [year, month] = monthYear.split('-');
      const monthStart = new Date(parseInt(year), parseInt(month) - 1, 1);
      const monthEnd = new Date(parseInt(year), parseInt(month), 0);
      
      let dailyAtts: any[] = [];
      try {
        const allDailyAtts = await getDailyAttendances();
        dailyAtts = allDailyAtts.filter((att: any) => {
          const attDate = new Date(att.date?.split('T')[0] || att.date);
          return attDate >= monthStart && attDate <= monthEnd && 
                 (att.employee_id || att.employeeId) === employeeId;
        });
      } catch (e) {
        // Attendance may not exist
      }

      // Fetch approved leaves for the month
      let approvedLeaves: any[] = [];
      try {
        const monthStartStr = `${year}-${month}-01`;
        const monthEndStr = `${year}-${month}-${monthEnd.getDate()}`;
        
        const allLeaves = await getLeaves({ 
          status: 'Approved',
          from: monthStartStr,
          to: monthEndStr
        });
        // Filter by employee name (leaves use employee_name, not employee_id)
        const employeeName = employeeData?.name || employeeData?.employee_name || "";
        approvedLeaves = allLeaves.filter((leave: any) => 
          (leave.employee_name || "").toLowerCase() === employeeName.toLowerCase()
        );
      } catch (e) {
        // Leaves may not exist
      }

      // Check for existing payroll labour record for the month
      try {
        const payrollRecords = await getPayrollLabour({ 
          employee_id: employeeId, 
          month_year: monthYear 
        });
        if (payrollRecords && payrollRecords.length > 0) {
        }
      } catch (e) {
        // May not exist
      }

      // Check for existing payslip data first - if exists, use it (preferred)
      let existingPayslipData: any = null;
      try {
        const payslips = await getPayslips({ 
          employee_id: employeeId, 
          month_year: monthYear,
          type: 'labour' 
        });
        if (payslips && payslips.length > 0 && payslips[0].payslip_data) {
          existingPayslipData = payslips[0].payslip_data;
        }
      } catch (e) {
        // Payslip may not exist
      }

      // If existing payslip data exists, use it directly
      if (existingPayslipData) {
        // Set all form data explicitly to ensure all fields are populated
        setFormData({
          employee_id: employeeId,
          labour_name: existingPayslipData.labour_name || employeeData?.name || employeeData?.employee_name || "",
          wages_per_day: existingPayslipData.wages_per_day || 0,
          regular_days: existingPayslipData.regular_days || 0,
          regular_wages: existingPayslipData.regular_wages || 0,
          ot_hours: existingPayslipData.ot_hours || 0,
          ot_wages: existingPayslipData.ot_wages || 0,
          tour_days: existingPayslipData.tour_days || 0,
          tour_wages: existingPayslipData.tour_wages || 0,
          tour_ot_hours: existingPayslipData.tour_ot_hours || 0,
          tour_ot_wages: existingPayslipData.tour_ot_wages || 0,
          leaves: existingPayslipData.leaves || 0,
          leave_wages: existingPayslipData.leave_wages || 0,
          total_worked_days: existingPayslipData.total_worked_days || 0,
          total_wages: existingPayslipData.total_wages || 0,
          ppf: existingPayslipData.ppf || 0,
          esi: existingPayslipData.esi || 0,
          professional_tax: existingPayslipData.professional_tax || 0,
          advance: existingPayslipData.advance || 0,
          penalties: existingPayslipData.penalties || 0,
          total_deductions: existingPayslipData.total_deductions || 0,
          advance_start: existingPayslipData.advance_start || 0,
          advance_deduced: existingPayslipData.advance_deduced || 0,
          advance_added: existingPayslipData.advance_added || 0,
          advance_utilised: existingPayslipData.advance_utilised || 0,
          advance_end: existingPayslipData.advance_end || 0,
          net_paid: existingPayslipData.net_paid || 0,
        });
        setLoading(false);
        toast.success("Existing payslip data loaded");
        return;
      }

      // Calculate wages per day from pay details or employee salary
      const grossWage = payDetails?.gross_wage || employeeData?.salary || 0;
      const wagesPerDay = grossWage > 0 ? grossWage / 26 : 0;
      
      // Use monthly attendance if available (preferred), otherwise calculate from daily attendance
      let regularDays = 0;
      let tourDays = 0;
      let otHours = 0;
      let tourOtHours = 0;
      
      if (monthlyAtt) {
        // Use monthly attendance data (these are the authoritative values)
        regularDays = monthlyAtt?.regular_days || monthlyAtt?.regularDays || 0;
        tourDays = monthlyAtt?.tour_days || monthlyAtt?.tourDays || 0;
        otHours = Number(monthlyAtt?.ot_hours || monthlyAtt?.otHours || 0);
        tourOtHours = Number(monthlyAtt?.tour_ot_hours || monthlyAtt?.tourOtHours || 0);
      } else {
        // Fallback: Calculate from daily attendance
        // Regular days: shift_type is "Regular" or null/empty, and status is not "Absent" or "On Leave"
        regularDays = dailyAtts.filter((d: any) => 
          (d.shift_type === "Regular" || !d.shift_type || d.shift_type === "") &&
          d.status !== "Absent" && d.status !== "On Leave"
        ).length;
        
        // OT hours: sum of all ot_hours from regular shifts
        otHours = dailyAtts
          .filter((d: any) => d.shift_type === "Regular" || !d.shift_type || d.shift_type === "")
          .reduce((sum: number, d: any) => sum + (Number(d.ot_hours) || 0), 0);
        
        // Tour days: shift_type is "Tour" and status is not "Absent" or "On Leave"
        tourDays = dailyAtts.filter((d: any) => 
          d.shift_type === "Tour" && 
          d.status !== "Absent" && d.status !== "On Leave"
        ).length;
        
        // Tour OT hours: sum of tour_ot_hours from tour shifts
        tourOtHours = dailyAtts
          .filter((d: any) => d.shift_type === "Tour")
          .reduce((sum: number, d: any) => sum + (Number(d.tour_ot_hours) || 0), 0);
      }
      
      // Calculate leaves - use monthly attendance if available, otherwise calculate from daily/approved leaves
      let finalLeaves = 0;
      
      if (monthlyAtt) {
        // Use leaves from monthly attendance (authoritative)
        finalLeaves = monthlyAtt?.leaves || monthlyAtt?.leavesTaken || 0;
      } else {
        // Fallback: Calculate from approved leaves and daily attendance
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
        
        // Count leaves from daily attendance marked as "On Leave"
        const dailyLeaveCount = dailyAtts.filter((d: any) => 
          d.status === 'On Leave' || d.status === 'on leave'
        ).length;
        
        // Use approved leaves count or daily leave count
        const leaves = leaveDates.size > 0 ? leaveDates.size : dailyLeaveCount;
        
        // Also use leaves_required from approved leaves if available
        const totalLeavesRequired = approvedLeaves.reduce((sum, l) => 
          sum + (Number(l.leaves_required || l.leavesRequired) || 0), 0
        );
        finalLeaves = totalLeavesRequired > 0 ? Math.max(leaves, totalLeavesRequired) : leaves;
      }
      
      // Calculate wages
      const regularWages = Math.round(regularDays * wagesPerDay * 100) / 100;
      // OT wages: OT hours * (wages per day / 8) - standard hourly rate
      const otWages = Math.round((otHours * wagesPerDay) / 8 * 100) / 100;
      // Tour wages: typically 1.2x regular wage per day
      const tourWages = Math.round(tourDays * wagesPerDay * 1.2 * 100) / 100;
      // Tour OT wages: Tour OT hours * (wages per day / 8) * 1.5 - premium for tour OT
      const tourOtWages = Math.round((tourOtHours * wagesPerDay) / 8 * 1.5 * 100) / 100;
      const leaveWages = 0; // Leaves typically don't get wages
      
      const totalWorkedDays = regularDays + tourDays;
      const totalWages = Math.round((regularWages + otWages + tourWages + tourOtWages + leaveWages) * 100) / 100;
      
      // Calculate deductions (proportional to worked days or fixed amounts)
      const ppfBase = payDetails?.epf || 0;
      const esiBase = payDetails?.esi || 0;
      // For labour, deductions are typically calculated as percentage of total wages
      // PPF is typically 12% of total wages
      const ppf = totalWages > 0 ? Math.round((totalWages * 0.12) * 100) / 100 : Math.round(ppfBase * 100) / 100;
      // ESI is typically 0.75% of total wages
      const esi = totalWages > 0 ? Math.round((totalWages * 0.0075) * 100) / 100 : Math.round(esiBase * 100) / 100;
      // Professional tax is typically a fixed amount (200-500) or from pay details
      const professionalTax = payDetails?.professional_tax || (totalWages > 0 ? 200 : 0);
      // Penalties from pay details or 0
      const penalties = payDetails?.penalties || 0;
      
      const totalDeductions = Math.round((ppf + esi + professionalTax + advanceInstallment + penalties) * 100) / 100;
      const netPaid = Math.round((totalWages - totalDeductions) * 100) / 100;

      // Advance tracking
      // advance_start = current outstanding balance - advances added this month + advances deducted this month
      // This gives us the balance at the start of the month
      const advanceStart = Math.round((totalAdvance - advanceAdded + advanceInstallment) * 100) / 100;
      const advanceDeduced = Math.round(advanceInstallment);
      // advanceAdded is already calculated above from advance ledger entries in current month
      const advanceUtilised = advanceDeduced;
      const advanceEnd = Math.round((advanceStart - advanceDeduced + advanceAdded) * 100) / 100;

      // Set all form data explicitly to ensure all fields are populated
      setFormData({
        employee_id: employeeId,
        labour_name: employeeData?.name || employeeData?.employee_name || "",
        wages_per_day: Math.round(wagesPerDay * 100) / 100,
        regular_days: regularDays,
        regular_wages: regularWages,
        ot_hours: Math.round(otHours * 10) / 10, // Round to 1 decimal
        ot_wages: otWages,
        tour_days: tourDays,
        tour_wages: tourWages,
        tour_ot_hours: Math.round(tourOtHours * 10) / 10, // Round to 1 decimal
        tour_ot_wages: tourOtWages,
        leaves: finalLeaves,
        leave_wages: leaveWages,
        total_worked_days: Math.round((totalWorkedDays + finalLeaves) * 10) / 10,
        total_wages: totalWages,
        ppf: ppf,
        esi: esi,
        professional_tax: professionalTax,
        advance: advanceDeduced,
        penalties: penalties,
        total_deductions: totalDeductions,
        advance_start: advanceStart,
        advance_deduced: advanceDeduced,
        advance_added: advanceAdded,
        advance_utilised: advanceUtilised,
        advance_end: advanceEnd,
        net_paid: netPaid,
      });

      console.log("Form data set:", {
        regularDays,
        tourDays,
        otHours,
        tourOtHours,
        ppf,
        esi,
        professionalTax,
        penalties,
        advanceStart,
        advanceDeduced,
        advanceAdded,
        advanceEnd
      });
      
      toast.success("Labour data loaded successfully");
    } catch (error: any) {
      console.error("Error loading labour data:", error);
      toast.error(error?.response?.data?.message || "Failed to load labour data");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
    const updated = { ...formData, [field]: value };
    
    // Recalculate wages when relevant fields change
    if (["wages_per_day", "regular_days", "ot_hours", "tour_days", "tour_ot_hours", "leaves"].includes(field)) {
      updated.regular_wages = Math.round(updated.regular_days * updated.wages_per_day * 100) / 100;
      updated.ot_wages = Math.round((updated.ot_hours * updated.wages_per_day) / 8 * 100) / 100;
      updated.tour_wages = Math.round(updated.tour_days * updated.wages_per_day * 1.2 * 100) / 100; // Tour is 1.2x
      updated.tour_ot_wages = Math.round((updated.tour_ot_hours * updated.wages_per_day) / 8 * 1.5 * 100) / 100; // Tour OT is 1.5x
      updated.leave_wages = 0; // Leaves don't get wages
      updated.total_worked_days = Math.round((updated.regular_days + updated.tour_days + updated.leaves) * 10) / 10;
      updated.total_wages = Math.round((updated.regular_wages + updated.ot_wages + updated.tour_wages + updated.tour_ot_wages + updated.leave_wages) * 100) / 100;
      updated.net_paid = Math.round((updated.total_wages - updated.total_deductions) * 100) / 100;
    }
    
    // Recalculate deductions
    if (["ppf", "esi", "professional_tax", "advance", "penalties"].includes(field)) {
      // Ensure advance is always positive
      if (field === "advance") {
        updated.advance = Math.abs(Number(value) || 0);
        updated.advance_deduced = updated.advance;
        updated.advance_utilised = updated.advance_deduced;
      }
      updated.total_deductions = Math.round((updated.ppf + updated.esi + updated.professional_tax + updated.advance + updated.penalties) * 100) / 100;
      updated.net_paid = Math.round((updated.total_wages - updated.total_deductions) * 100) / 100;
    }
    
    // Update advance tracking
    if (["advance_start", "advance_deduced", "advance_added"].includes(field)) {
      updated.advance_end = Math.round((updated.advance_start - updated.advance_deduced + updated.advance_added) * 100) / 100;
      if (field === "advance_deduced") {
        updated.advance_utilised = updated.advance_deduced;
        updated.advance = updated.advance_deduced;
      }
    }
    
    setFormData(updated);
  };

  const handleGeneratePayslip = async () => {
    if (!formData.employee_id) {
      toast.error("Please select a labour employee");
      return;
    }

    setLoading(true);
    try {
      // Check if payroll labour record exists
      let payrollRecordId: string | null = null;
      try {
        const payrollRecords = await getPayrollLabour({ 
          employee_id: formData.employee_id, 
          month_year: monthYear 
        });
        if (payrollRecords && payrollRecords.length > 0) {
          payrollRecordId = payrollRecords[0].id;
        }
      } catch (e) {
        // Ignore
      }

      // Create or update payroll labour record
      if (payrollRecordId) {
        // Update existing record
        await updatePayrollLabour(payrollRecordId, {
          employee_id: formData.employee_id,
          month_year: monthYear,
          wages_per_day: formData.wages_per_day,
          deductions: formData.total_deductions,
          net_pay: formData.net_paid,
        });
      } else {
        // Create new record
        await createPayrollLabour({
          employee_id: formData.employee_id,
          month_year: monthYear,
          wages_per_day: formData.wages_per_day,
          deductions: formData.total_deductions,
          net_pay: formData.net_paid,
        });
      }

      // Create payslip
      await createPayslip({
        employee_id: formData.employee_id,
        month_year: monthYear,
        type: "labour",
        payslip_data: formData,
      });

      toast.success("Labour payslip generated successfully");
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

  const netPayable = formData.net_paid;

  const labelClass = HRMS_FORM_LABEL_CLASS;
  const cardShellClass =
    "space-y-5 rounded-[18px] border border-[#e4e8f5] bg-white px-5 py-5 shadow-[0_18px_44px_-34px_rgba(63,76,125,0.28)]";
  const summaryCardClass =
    "rounded-[16px] border border-[#d9dde9] bg-[#f4f6fb] px-5 py-4 shadow-[0_16px_38px_-32px_rgba(63,76,125,0.24)]";

  const [year, month] = monthYear.split('-');
  const prevDate = new Date(parseInt(year), parseInt(month) - 2);
  const lastDayPrevMonth = new Date(prevDate.getFullYear(), prevDate.getMonth() + 1, 0);
  const advanceStartLabel = `${String(lastDayPrevMonth.getDate()).padStart(2, "0")}/${String(
    lastDayPrevMonth.getMonth() + 1,
  ).padStart(2, "0")}/${lastDayPrevMonth.getFullYear()}`;

  const currDate = new Date(parseInt(year), parseInt(month) - 1);
  const lastDayCurrMonth = new Date(currDate.getFullYear(), currDate.getMonth() + 1, 0);
  const advanceEndLabel = `${String(lastDayCurrMonth.getDate()).padStart(2, "0")}/${String(
    lastDayCurrMonth.getMonth() + 1,
  ).padStart(2, "0")}/${lastDayCurrMonth.getFullYear()}`;

  return (
    <HrmsFormPage
      icon={<HardHat className="h-6 w-6" strokeWidth={1.8} />}
      title="Add Labour Payslip"
      subtitle="Compile tour, overtime, and advance balances for labour payroll"
    >
      <div className={HRMS_FORM_SECTION_GAP_CLASS}>
        {loading ? (
          <div className="rounded-[18px] border border-[#d7dcf0] bg-[#eef2ff] px-6 py-4 text-sm font-semibold text-[#3d4db4] shadow-[0_16px_38px_-32px_rgba(63,76,125,0.25)]">
            Loading labour data...
          </div>
        ) : null}

        <HrmsFormSection
          icon={<CalendarDays className="h-5 w-5" strokeWidth={1.8} />}
          title="Attendance & Wage Details"
          subtitle="Select the labour employee and confirm the monthly wage components"
        >
          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
            <div className={cardShellClass}>
              <div>
                <h3 className="text-base font-semibold text-[#111a2f]">Labour Information</h3>
                <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>
                  Choose the labour employee and review their daily wage inputs
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className={labelClass}>Select Labour Employee</label>
                  <Select value={formData.employee_id} onValueChange={(value) => handleInputChange("employee_id", value)}>
                    <SelectTrigger className={HRMS_FORM_SELECT_CLASS}>
                      <SelectValue placeholder="Select a labour employee" />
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
                  <label className={labelClass}>Name</label>
                  <Input
                    value={formData.labour_name}
                    className="disabled:bg-[#edf0fb]"
                    onChange={(e) => handleInputChange("labour_name", e.target.value)}
                    disabled
                  />
                </div>

                <div className="space-y-2">
                  <label className={labelClass}>Wages / Day (₹)</label>
                  <Input
                    type="number"
                    value={formData.wages_per_day}
                    onChange={(e) => handleInputChange("wages_per_day", Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-4 border-t border-[#edf0fa] pt-4">
                <div>
                  <h4 className="text-sm font-semibold text-[#111a2f]">Wage Breakdown</h4>
                  <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Capture regular, overtime, and tour earnings</p>
                </div>

                <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
                  <div className="space-y-2">
                    <label className={labelClass}>Regular Days</label>
                    <Input
                      type="number"
                      step="0.1"
                      value={formData.regular_days}
                      onChange={(e) => handleInputChange("regular_days", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Regular Wages (₹)</label>
                    <Input
                      type="number"
                      value={formData.regular_wages}
                      onChange={(e) => handleInputChange("regular_wages", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Overtime Hours</label>
                    <Input
                      type="number"
                      value={formData.ot_hours}
                      onChange={(e) => handleInputChange("ot_hours", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Overtime Wages (₹)</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.ot_wages}
                      onChange={(e) => handleInputChange("ot_wages", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Tour Days</label>
                    <Input
                      type="number"
                      value={formData.tour_days}
                      onChange={(e) => handleInputChange("tour_days", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Tour Wages (₹)</label>
                    <Input
                      type="number"
                      value={formData.tour_wages}
                      onChange={(e) => handleInputChange("tour_wages", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Tour OT Hours</label>
                    <Input
                      type="number"
                      step="0.1"
                      value={formData.tour_ot_hours}
                      onChange={(e) => handleInputChange("tour_ot_hours", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Tour OT Wages (₹)</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.tour_ot_wages}
                      onChange={(e) => handleInputChange("tour_ot_wages", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Leaves</label>
                    <Input
                      type="number"
                      value={formData.leaves}
                      onChange={(e) => handleInputChange("leaves", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Leave Wages (₹)</label>
                    <Input
                      type="number"
                      value={formData.leave_wages}
                      onChange={(e) => handleInputChange("leave_wages", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Total Worked Days</label>
                    <Input type="number" step="0.1" value={formData.total_worked_days} className="font-semibold" disabled />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Total Wages (₹)</label>
                    <Input type="number" value={formData.total_wages} className="font-semibold" disabled />
                  </div>
                </div>
              </div>
            </div>

            <div className={cardShellClass}>
              <div>
                <h3 className="text-base font-semibold text-[#111a2f]">Deductions & Advances</h3>
                <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>
                  Update statutory deductions and the monthly advance utilisation
                </p>
              </div>

              <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
                <div className="space-y-2">
                  <label className={labelClass}>PPF (₹)</label>
                  <Input type="number" value={formData.ppf} onChange={(e) => handleInputChange("ppf", Number(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>ESI (₹)</label>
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
                  <label className={labelClass}>Advance Deduction (₹)</label>
                  <Input type="number" value={formData.advance} onChange={(e) => handleInputChange("advance", Number(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Penalties (₹)</label>
                  <Input type="number" value={formData.penalties} onChange={(e) => handleInputChange("penalties", Number(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Total Deductions (₹)</label>
                  <Input type="number" value={formData.total_deductions} className="font-semibold" disabled />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Net Paid (₹)</label>
                  <Input type="number" value={formData.net_paid} className="font-semibold" disabled />
                </div>
              </div>

              <div className="space-y-4 border-t border-[#edf0fa] pt-4">
                <div>
                  <h4 className="text-sm font-semibold text-[#111a2f]">Advance Cycle</h4>
                  <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Track the opening, movement, and closing balances</p>
                </div>
                <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
                  <div className="space-y-2">
                    <label className={labelClass}>Advance Start ({advanceStartLabel})</label>
                    <Input
                      type="number"
                      value={formData.advance_start}
                      onChange={(e) => handleInputChange("advance_start", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Advance Deduced (₹)</label>
                    <Input
                      type="number"
                      value={formData.advance_deduced}
                      onChange={(e) => handleInputChange("advance_deduced", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Advance Added (₹)</label>
                    <Input
                      type="number"
                      value={formData.advance_added}
                      onChange={(e) => handleInputChange("advance_added", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Advance Utilised (₹)</label>
                    <Input
                      type="number"
                      value={formData.advance_utilised}
                      onChange={(e) => handleInputChange("advance_utilised", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Advance End ({advanceEndLabel})</label>
                    <Input
                      type="number"
                      value={formData.advance_end}
                      onChange={(e) => handleInputChange("advance_end", Number(e.target.value))}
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
          subtitle="A quick overview of gross earnings, deductions, and payable amount"
          tone="amber"
        >
          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-3`}>
            <div className={`${summaryCardClass} text-[#2d4cff]`}>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#546086]">Total Wages</p>
              <p className="text-2xl font-semibold">₹{formData.total_wages.toLocaleString("en-IN")}</p>
              <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Includes regular, OT, tour and leave wages</p>
            </div>
            <div className={`${summaryCardClass} text-[#d26b11]`}>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#546086]">Total Deductions</p>
              <p className="text-2xl font-semibold">₹{formData.total_deductions.toLocaleString("en-IN")}</p>
              <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Sum of PPF, ESI, advances and penalties</p>
            </div>
            <div className={`${summaryCardClass} text-[#198754]`}>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#546086]">Net Payable</p>
              <p className="text-2xl font-semibold">₹{netPayable.toLocaleString("en-IN")}</p>
              <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Amount payable after all recoveries</p>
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
