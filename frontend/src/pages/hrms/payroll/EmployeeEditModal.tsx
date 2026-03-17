import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PayrollEmployee } from "@/types/payroll";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAdvanceLedger, getPayDetailsByEmployeeId, getMonthlyAttendances, getPayslips, updatePayslip } from "@/lib/api";

interface EmployeeEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: PayrollEmployee | null;
  onSave: (updatedEmployee: PayrollEmployee) => void;
}

interface ExtendedFormData extends PayrollEmployee {
  gross_wage: number;
  working_days: number;
  leaves: number;
  late_marks: number;
  basic_wage: number;
  total_earnings: number;
  advance_balance_previous: number;
  advance_balance_current: number;
  paid_days: number;
  remaining_leaves: number;
  epf: number;
  esi: number;
  professional_tax: number;
  advance_recovery: number;
  penalties: number;
  total_deductions: number;
  net_salary: number;
}

export function EmployeeEditModal({ isOpen, onClose, employee, onSave }: EmployeeEditModalProps) {
  const [formData, setFormData] = useState<ExtendedFormData | null>(null);
  const [loading, setLoading] = useState(false);
  const [payslipId, setPayslipId] = useState<string | null>(null);

  useEffect(() => {
    const loadEmployeeData = async () => {
      if (employee) {
        setLoading(true);
        try {
          // Get month_year from employee or use current month
          const empMonthYear = employee.month_year || 
            `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
          
          // Try to fetch existing payslip first - use saved payslip_data if available
          let savedPayslipData: any = null;
          try {
            const payslips = await getPayslips({ 
              employee_id: employee.employee_id, 
              month_year: empMonthYear,
              type: 'employee' 
            });
            if (payslips && payslips.length > 0) {
              savedPayslipData = payslips[0].payslip_data || null;
              setPayslipId(payslips[0].id || null);
            }
          } catch (e) {
            // Payslip may not exist, continue to fetch other data
          }

          // If we have saved payslip_data, use it directly (this matches what was entered in the form)
          if (savedPayslipData) {
            setFormData({
              ...employee,
              gross_wage: savedPayslipData.gross_wage || 0,
              working_days: savedPayslipData.total_working_days || 26,
              leaves: savedPayslipData.leaves_taken || 0,
              late_marks: savedPayslipData.total_late_marks || 0,
              basic_wage: savedPayslipData.basic_wage || 0,
              total_earnings: savedPayslipData.total_earnings || 0,
              advance_balance_previous: savedPayslipData.advance_balance_previous || 0,
              advance_balance_current: savedPayslipData.advance_balance_current || 0,
              paid_days: savedPayslipData.paid_days || 26,
              remaining_leaves: savedPayslipData.remaining_leaves || 0,
              epf: savedPayslipData.epf || 0,
              esi: savedPayslipData.esi || 0,
              professional_tax: savedPayslipData.professional_tax || 0,
              advance_recovery: savedPayslipData.advance_recovery || 0,
              penalties: savedPayslipData.penalties || 0,
              total_deductions: savedPayslipData.total_deductions || 0,
              net_salary: savedPayslipData.net_salary || 0,
            });
            setLoading(false);
            return;
          }

          // Fallback: Fetch data from various sources if no saved payslip exists
          // Initialize with employee data, but ensure calculations are correct
          const grossWage = employee.salary || 0;
          const deductions = employee.deductions || 0;
          
          // Fetch pay details for more accurate deduction breakdown
          let payDetails: any = null;
          try {
            payDetails = await getPayDetailsByEmployeeId(employee.employee_id);
          } catch (e) {
            // Pay details may not exist, continue with defaults
          }

          // Fetch monthly attendance for actual working days, leaves, etc.
          let monthlyAtt: any = null;
          try {
            const monthlyAtts = await getMonthlyAttendances({ month_year: empMonthYear });
            monthlyAtt = monthlyAtts.find((a: any) => 
              (a.employee_id || a.employeeId) === employee.employee_id
            );
          } catch (e) {
            // Attendance may not exist, continue with defaults
          }

          // Fetch advance ledger for advance balance
          let advances: any[] = [];
          let advanceRecovery = 0;
          let totalAdvance = 0;
          try {
            advances = await getAdvanceLedger({ employee_id: employee.employee_id });
            advanceRecovery = Math.abs(advances.reduce((sum, a) => sum + (Number(a.fixed_installment) || 0), 0));
            totalAdvance = advances.reduce((sum, a) => sum + (Number(a.outstanding_balance) || 0), 0);
          } catch (e) {
            // Advance ledger may not exist, continue with defaults
          }
          
          // Use pay details if available, otherwise estimate from total deductions
          const grossWageFromPayDetails = payDetails?.gross_wage || grossWage;
          const basicWage = payDetails?.basic_wage || grossWageFromPayDetails;
          let epf = 0;
          let esi = 0;
          let professionalTax = 0;
          let penalties = 0;
          
          if (payDetails) {
            epf = Number(payDetails.epf || 0);
            esi = Number(payDetails.esi || 0);
            professionalTax = Number(payDetails.professional_tax || 0);
            penalties = Number(payDetails.penalties || 0);
          } else {
            // Estimate deductions proportionally if pay details don't exist
            epf = deductions * 0.7;
            esi = deductions * 0.1;
            professionalTax = deductions * 0.05;
            penalties = deductions * 0.05;
          }
          
          // Get attendance values
          const workingDays = monthlyAtt?.total_days || monthlyAtt?.totalDays || 26;
          const leaves = monthlyAtt?.leaves || monthlyAtt?.leavesTaken || 0;
          const lateMarks = monthlyAtt?.late_marks || monthlyAtt?.lateMarks || 0;
          const presentDays = monthlyAtt?.present_days || monthlyAtt?.presentDays || 0;
          const paidDays = (presentDays + leaves) > 0 ? (presentDays + leaves) : workingDays;
          const remainingLeaves = monthlyAtt?.remaining_leaves || monthlyAtt?.remainingLeaves || 0;
          
          // Calculate total earnings based on paid days (matching preview logic)
          const totalEarnings = paidDays > 0 ? (paidDays / 26) * grossWageFromPayDetails : grossWageFromPayDetails;
          
          // Calculate total deductions
          const totalDeductions = epf + esi + professionalTax + advanceRecovery + penalties;
          const calculatedNetSalary = totalEarnings - totalDeductions;
          
          setFormData({
            ...employee,
            gross_wage: grossWageFromPayDetails,
            working_days: workingDays,
            leaves: leaves,
            late_marks: lateMarks,
            basic_wage: basicWage,
            total_earnings: totalEarnings,
            advance_balance_previous: totalAdvance,
            advance_balance_current: totalAdvance - advanceRecovery,
            paid_days: paidDays,
            remaining_leaves: remainingLeaves,
            epf: Math.round(epf),
            esi: Math.round(esi),
            professional_tax: Math.round(professionalTax),
            advance_recovery: Math.round(advanceRecovery),
            penalties: Math.round(penalties),
            total_deductions: totalDeductions,
            net_salary: calculatedNetSalary,
          });
        } catch (error) {
          console.error("Error loading employee data:", error);
          // Fallback to basic initialization
          const grossWage = employee.salary || 0;
          const deductions = employee.deductions || 0;
          const netPay = employee.net_pay || 0;
          const epf = deductions * 0.7;
          const esi = deductions * 0.1;
          const professionalTax = deductions * 0.05;
          const advanceRecovery = deductions * 0.1;
          const penalties = deductions * 0.05;
          
          setFormData({
            ...employee,
            gross_wage: grossWage,
            working_days: 26,
            leaves: 2,
            late_marks: 1,
            basic_wage: grossWage,
            total_earnings: grossWage,
            advance_balance_previous: 0,
            advance_balance_current: 0,
            paid_days: 26,
            remaining_leaves: 0,
            epf: Math.round(epf),
            esi: Math.round(esi),
            professional_tax: Math.round(professionalTax),
            advance_recovery: Math.round(advanceRecovery),
            penalties: Math.round(penalties),
            total_deductions: deductions,
            net_salary: netPay,
          });
        } finally {
          setLoading(false);
        }
      }
    };

    loadEmployeeData();
  }, [employee]);

  if (!formData || loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Loading employee data...</DialogTitle>
          </DialogHeader>
          <div className="p-8 text-center">Please wait...</div>
        </DialogContent>
      </Dialog>
    );
  }

  const handleFieldChange = (field: string, value: number | string) => {
    const updated = { ...formData, [field]: value };
    
    // Recalculate total deductions when deduction fields change
    if (["epf", "esi", "professional_tax", "advance_recovery", "penalties"].includes(field)) {
      // Ensure advance_recovery is always positive (it's a deduction)
      const advanceRecoveryValue = field === "advance_recovery" ? Math.abs(Number(value) || 0) : updated.advance_recovery;
      updated.total_deductions = updated.epf + updated.esi + updated.professional_tax + advanceRecoveryValue + updated.penalties;
      
      // Update advance_balance_current when advance_recovery changes
      if (field === "advance_recovery") {
        updated.advance_balance_current = updated.advance_balance_previous - advanceRecoveryValue;
        updated.advance_recovery = advanceRecoveryValue; // Ensure it's stored as positive
      }
    }
    
    // Recalculate total earnings when gross wage or paid days change
    // Total earnings should always be calculated based on paid_days and gross_wage
    if (["paid_days", "gross_wage"].includes(field)) {
      const grossWage = updated.gross_wage || 0;
      const paidDays = updated.paid_days || 26;
      updated.total_earnings = paidDays > 0 ? (paidDays / 26) * grossWage : grossWage;
    }
    
    // When basic_wage is changed directly, it's independent - don't change total_earnings
    // But we might want to update gross_wage proportionally if needed (optional)
    
    // Update advance_balance_current when advance_balance_previous changes
    if (field === "advance_balance_previous") {
      updated.advance_balance_current = (Number(value) || 0) - (updated.advance_recovery || 0);
    }
    
    // Always recalculate net salary
    updated.net_salary = updated.total_earnings - updated.total_deductions;
    
    setFormData(updated);
  };

  const handleSave = async () => {
    if (formData) {
      // Ensure calculations are up to date before saving
      const finalDeductions = formData.epf + formData.esi + formData.professional_tax + formData.advance_recovery + formData.penalties;
      const finalEarnings = formData.total_earnings || formData.basic_wage || 0;
      const finalNetPay = finalEarnings - finalDeductions;
      
      const updatedEmployee: PayrollEmployee = {
        id: formData.id,
        employee_id: formData.employee_id,
        employee_name: formData.employee_name,
        department: formData.department,
        designation: formData.designation,
        email: formData.email,
        salary: finalEarnings,
        deductions: finalDeductions,
        net_pay: finalNetPay,
      };

      // Also update the payslip with the updated payslip_data
      if (payslipId) {
        try {
          
          await updatePayslip(payslipId, {
            payslip_data: {
              employee_name: formData.employee_name,
              employee_id: formData.employee_id,
              designation: formData.designation,
              department: formData.department,
              gross_wage: formData.gross_wage,
              total_working_days: formData.working_days,
              leaves_taken: formData.leaves,
              total_late_marks: formData.late_marks,
              basic_wage: formData.basic_wage,
              total_earnings: finalEarnings,
              advance_balance_previous: formData.advance_balance_previous,
              advance_balance_current: formData.advance_balance_current,
              paid_days: formData.paid_days,
              remaining_leaves: formData.remaining_leaves,
              epf: formData.epf,
              esi: formData.esi,
              professional_tax: formData.professional_tax,
              advance_recovery: formData.advance_recovery,
              penalties: formData.penalties,
              total_deductions: finalDeductions,
              net_salary: finalNetPay,
              employer_pf_contribution: formData.epf,
            }
          });
        } catch (error) {
          console.error("Error updating payslip:", error);
          // Continue anyway - the payroll employee record is still updated
        }
      }

      onSave(updatedEmployee);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Edit Payroll - {formData.employee_name}</DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-6">
          {/* Employee Information */}
          <div>
            <h3 className="font-semibold text-lg border-b pb-2 mb-4">Employee Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-2">Name</label>
                <Input
                  value={formData.employee_name}
                  onChange={(e) =>
                    setFormData({ ...formData, employee_name: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Employee ID</label>
                <Input value={formData.id} disabled className="bg-gray-50" />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Designation</label>
                <Input
                  value={formData.designation}
                  onChange={(e) =>
                    setFormData({ ...formData, designation: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Department</label>
                <Input
                  value={formData.department}
                  onChange={(e) =>
                    setFormData({ ...formData, department: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Gross Wage (₹)</label>
                <Input
                  type="number"
                  value={formData.gross_wage}
                  onChange={(e) =>
                    handleFieldChange("gross_wage", Number(e.target.value))
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Working Days</label>
                <Input
                  type="number"
                  value={formData.working_days}
                  onChange={(e) =>
                    setFormData({ ...formData, working_days: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Leaves</label>
                <Input
                  type="number"
                  value={formData.leaves}
                  onChange={(e) =>
                    setFormData({ ...formData, leaves: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Late Marks</label>
                <Input
                  type="number"
                  value={formData.late_marks}
                  onChange={(e) =>
                    setFormData({ ...formData, late_marks: Number(e.target.value) })
                  }
                />
              </div>
            </div>
          </div>

          {/* Earnings */}
          <div>
            <h3 className="font-semibold text-lg border-b pb-2 mb-4">Earnings</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-2">Basic Wage (₹)</label>
                <Input
                  type="number"
                  value={formData.basic_wage}
                  onChange={(e) =>
                    handleFieldChange("basic_wage", Number(e.target.value))
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Total Earnings (₹)</label>
                <Input
                  type="number"
                  value={formData.total_earnings}
                  onChange={(e) =>
                    handleFieldChange("total_earnings", Number(e.target.value))
                  }
                  className="font-semibold bg-gray-50"
                  disabled
                />
              </div>
            </div>
          </div>

          {/* Advance Balance */}
          <div>
            <h3 className="font-semibold text-lg border-b pb-2 mb-4">Advance Balance</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-2">
                  As on 31/08/2025 (₹)
                </label>
                <Input
                  type="number"
                  value={formData.advance_balance_previous}
                  onChange={(e) =>
                    handleFieldChange("advance_balance_previous", Number(e.target.value))
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">
                  As on 30/09/2025 (₹)
                </label>
                <Input
                  type="number"
                  value={formData.advance_balance_current}
                  onChange={(e) =>
                    handleFieldChange("advance_balance_current", Number(e.target.value))
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Paid Days</label>
                <Input
                  type="number"
                  value={formData.paid_days}
                  onChange={(e) =>
                    handleFieldChange("paid_days", Number(e.target.value))
                  }
                  min="0"
                  max="26"
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Remaining Leaves</label>
                <Input
                  type="number"
                  step="0.5"
                  value={formData.remaining_leaves}
                  onChange={(e) =>
                    setFormData({ ...formData, remaining_leaves: Number(e.target.value) })
                  }
                />
              </div>
            </div>
          </div>

          {/* Deductions */}
          <div>
            <h3 className="font-semibold text-lg border-b pb-2 mb-4">Deductions</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-2">EPF (₹)</label>
                <Input
                  type="number"
                  value={formData.epf}
                  onChange={(e) =>
                    handleFieldChange("epf", Number(e.target.value))
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">ESI (₹)</label>
                <Input
                  type="number"
                  value={formData.esi}
                  onChange={(e) =>
                    handleFieldChange("esi", Number(e.target.value))
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Professional Tax (₹)</label>
                <Input
                  type="number"
                  value={formData.professional_tax}
                  onChange={(e) =>
                    handleFieldChange("professional_tax", Number(e.target.value))
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Advance Recovery (₹)</label>
                <Input
                  type="number"
                  value={formData.advance_recovery}
                  onChange={(e) =>
                    handleFieldChange("advance_recovery", Number(e.target.value))
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Penalties (₹)</label>
                <Input
                  type="number"
                  value={formData.penalties}
                  onChange={(e) =>
                    handleFieldChange("penalties", Number(e.target.value))
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Total Deductions (₹)</label>
                <Input
                  type="number"
                  value={formData.total_deductions}
                  className="font-semibold bg-gray-50"
                  disabled
                />
              </div>
            </div>
          </div>

          {/* Net Salary */}
          <div className="bg-green-50 p-4 rounded">
            <label className="text-sm font-medium block mb-2">Net Salary (₹)</label>
            <Input
              type="number"
              value={formData.net_salary}
              className="font-bold text-lg bg-gray-50"
              disabled
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-red-500 text-red-500 hover:bg-red-50"
          >
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
