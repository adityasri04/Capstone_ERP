import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";
import { PayrollEmployee, PayslipData } from "@/types/payroll";
import { useState, useEffect } from "react";
import { getPayslips, getPayDetailsByEmployeeId, getAdvanceLedger, getMonthlyAttendances } from "@/lib/api";

interface EmployeePDFPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  employee: PayrollEmployee | null;
}

export default function EmployeePDFPreview({
  isOpen,
  onClose,
  employee,
}: EmployeePDFPreviewProps) {
  const [payslipData, setPayslipData] = useState<PayslipData | null>(null);
  const [loading, setLoading] = useState(false);
  const [monthYear, setMonthYear] = useState<string>("");

  useEffect(() => {
    const loadPayslipData = async () => {
      if (!employee) return;
      
      setLoading(true);
      try {
        // Get month_year from employee or use current month
        const empMonthYear = employee.month_year || 
          `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
        setMonthYear(empMonthYear);

        // Try to fetch existing payslip first - use saved payslip_data if available
        let payslip = null;
        let savedPayslipData: any = null;
        try {
          const payslips = await getPayslips({ 
            employee_id: employee.employee_id, 
            month_year: empMonthYear,
            type: 'employee' 
          });
          if (payslips && payslips.length > 0) {
            payslip = payslips[0];
            // Use saved payslip_data if it exists
            savedPayslipData = payslip.payslip_data || null;
          }
        } catch (e) {
          // Payslip may not exist, continue to fetch other data
        }

        // If we have saved payslip_data, use it directly (this matches what was entered in the form)
        if (savedPayslipData) {
          setPayslipData({
            employee_name: savedPayslipData.employee_name || employee.employee_name || "",
            employee_id: savedPayslipData.employee_id || employee.employee_id || "",
            designation: savedPayslipData.designation || employee.designation || "",
            department: savedPayslipData.department || employee.department || "",
            gross_wage: savedPayslipData.gross_wage || 0,
            total_working_days: savedPayslipData.total_working_days || 26,
            leaves_taken: savedPayslipData.leaves_taken || 0,
            total_late_marks: savedPayslipData.total_late_marks || 0,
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
            employer_pf_contribution: savedPayslipData.employer_pf_contribution || 0,
          });
          setLoading(false);
          return;
        }

        // Fallback: Fetch data from various sources if no saved payslip exists
        let payDetails: any = null;
        try {
          payDetails = await getPayDetailsByEmployeeId(employee.employee_id);
        } catch (e) {
          // Pay details may not exist
        }

        // Fetch advance ledger
        let advances: any[] = [];
        try {
          advances = await getAdvanceLedger({ employee_id: employee.employee_id });
        } catch (e) {
          // Advance ledger may not exist
        }

        // Fetch monthly attendance
        let monthlyAtt: any = null;
        try {
          const monthlyAtts = await getMonthlyAttendances({ month_year: empMonthYear });
          monthlyAtt = monthlyAtts.find((a: any) => 
            (a.employee_id || a.employeeId) === employee.employee_id
          );
        } catch (e) {
          // Attendance may not exist
        }

        // Calculate advance balances
        const totalAdvance = advances.reduce((sum, a) => 
          sum + (Number(a.outstanding_balance) || 0), 0
        );
        // Advance recovery should always be positive (it's a deduction)
        const advanceRecovery = Math.abs(advances.reduce((sum, a) => 
          sum + (Number(a.fixed_installment) || 0), 0
        ));

        // Build payslip data
        const grossWage = payDetails?.gross_wage || employee.salary || 0;
        const basicWage = payDetails?.basic_wage || grossWage;
        const workingDays = monthlyAtt?.total_days || monthlyAtt?.totalDays || 26;
        const leaves = monthlyAtt?.leaves || monthlyAtt?.leavesTaken || 0;
        const lateMarks = monthlyAtt?.late_marks || monthlyAtt?.lateMarks || 0;
        const presentDays = monthlyAtt?.present_days || monthlyAtt?.presentDays || 0;
        const paidDays = (presentDays + leaves) > 0 ? (presentDays + leaves) : workingDays; // Paid days = present + leaves
        const remainingLeaves = monthlyAtt?.remaining_leaves || monthlyAtt?.remainingLeaves || 0;

        // Calculate earnings based on paid days (out of 26 working days)
        const totalEarnings = paidDays > 0 ? (paidDays / 26) * grossWage : grossWage;

        // Get deductions
        const epf = payDetails?.epf || 0;
        const esi = payDetails?.esi || 0;
        const professionalTax = payDetails?.professional_tax || 0;
        const penalties = payDetails?.penalties || 0;
        
        const totalDeductions = epf + esi + professionalTax + advanceRecovery + penalties;
        const netSalary = totalEarnings - totalDeductions;

        setPayslipData({
          employee_name: employee.employee_name || "",
          employee_id: employee.employee_id || "",
          designation: employee.designation || "",
          department: employee.department || "",
          gross_wage: grossWage,
          total_working_days: workingDays,
          leaves_taken: leaves,
          total_late_marks: lateMarks,
          basic_wage: basicWage,
          total_earnings: totalEarnings,
          advance_balance_previous: totalAdvance,
          advance_balance_current: totalAdvance - advanceRecovery,
          paid_days: paidDays,
          remaining_leaves: remainingLeaves,
          epf: epf,
          esi: esi,
          professional_tax: professionalTax,
          advance_recovery: advanceRecovery,
          penalties: penalties,
          total_deductions: totalDeductions,
          net_salary: netSalary,
          employer_pf_contribution: epf, // Employer matches employee
        });
      } catch (error) {
        console.error("Error loading payslip data:", error);
        // Fallback to basic employee data
        const grossWage = employee.salary || 0;
        setPayslipData({
          employee_name: employee.employee_name || "",
          employee_id: employee.employee_id || "",
          designation: employee.designation || "",
          department: employee.department || "",
          gross_wage: grossWage,
          total_working_days: 26,
          leaves_taken: 0,
          total_late_marks: 0,
          basic_wage: grossWage,
          total_earnings: grossWage,
          advance_balance_previous: 0,
          advance_balance_current: 0,
          advance_recovery: 0,
          paid_days: 26,
          remaining_leaves: 0,
          epf: 0,
          esi: 0,
          professional_tax: 0,
          penalties: 0,
          total_deductions: 0,
          net_salary: grossWage,
          employer_pf_contribution: 0,
        });
      } finally {
        setLoading(false);
      }
    };

    if (isOpen && employee) {
      loadPayslipData();
    }
  }, [isOpen, employee]);

  if (!employee) return null;

  const handlePrint = () => {
    const printContent = document.getElementById("employee-payslip-content");
    if (!printContent || !payslipData) return;

    const printWindow = window.open("", "", "width=800,height=600");
    if (!printWindow) return;

    const employeeName = payslipData.employee_name || employee.employee_name;
    printWindow.document.write(`
      <html>
        <head>
          <title>Payslip - ${employeeName}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              margin: 0;
            }
            .payslip-container {
              max-width: 800px;
              margin: 0 auto;
              border: 2px solid #333;
              padding: 20px;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #333;
              padding-bottom: 10px;
              margin-bottom: 20px;
            }
            .section {
              margin-bottom: 20px;
            }
            .section-title {
              font-weight: bold;
              font-size: 16px;
              border-bottom: 1px solid #666;
              padding-bottom: 5px;
              margin-bottom: 10px;
            }
            .grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 10px;
            }
            .field {
              padding: 5px 0;
            }
            .field-label {
              font-weight: 600;
              color: #555;
            }
            .field-value {
              color: #000;
            }
            .total-row {
              font-weight: bold;
              font-size: 18px;
              margin-top: 10px;
              padding-top: 10px;
              border-top: 2px solid #333;
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const handleDownload = () => {
    handlePrint(); // For now, use print functionality which allows "Save as PDF"
  };

  // Format month/year for display
  const formatMonthYear = (monthYear: string) => {
    if (!monthYear) return new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
    const [year, month] = monthYear.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  // Get dates for advance balance labels
  const getAdvanceBalanceDates = (monthYear: string) => {
    if (!monthYear) {
      const now = new Date();
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1);
      const lastDayPrevMonth = new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0);
      const lastDayCurrMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return {
        previous: `${String(lastDayPrevMonth.getDate()).padStart(2, '0')}/${String(lastDayPrevMonth.getMonth() + 1).padStart(2, '0')}/${lastDayPrevMonth.getFullYear()}`,
        current: `${String(lastDayCurrMonth.getDate()).padStart(2, '0')}/${String(lastDayCurrMonth.getMonth() + 1).padStart(2, '0')}/${lastDayCurrMonth.getFullYear()}`
      };
    }
    const [year, month] = monthYear.split('-');
    const currDate = new Date(parseInt(year), parseInt(month) - 1);
    const prevDate = new Date(parseInt(year), parseInt(month) - 2);
    const lastDayPrevMonth = new Date(prevDate.getFullYear(), prevDate.getMonth() + 1, 0);
    const lastDayCurrMonth = new Date(currDate.getFullYear(), currDate.getMonth() + 1, 0);
    return {
      previous: `${String(lastDayPrevMonth.getDate()).padStart(2, '0')}/${String(lastDayPrevMonth.getMonth() + 1).padStart(2, '0')}/${lastDayPrevMonth.getFullYear()}`,
      current: `${String(lastDayCurrMonth.getDate()).padStart(2, '0')}/${String(lastDayCurrMonth.getMonth() + 1).padStart(2, '0')}/${lastDayCurrMonth.getFullYear()}`
    };
  };

  if (loading || !payslipData) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Employee Payslip Preview</DialogTitle>
          </DialogHeader>
          <div className="p-8 text-center">Loading payslip data...</div>
        </DialogContent>
      </Dialog>
    );
  }

  // Extract values from payslip data and recalculate to ensure accuracy
  const grossWage = payslipData.gross_wage || 0;
  const workingDays = payslipData.total_working_days || 26;
  const leaves = payslipData.leaves_taken || 0;
  const lateMarks = payslipData.total_late_marks || 0;
  const paidDays = payslipData.paid_days || 0;
  const remainingLeaves = payslipData.remaining_leaves || 0;
  const advanceBalancePrevious = payslipData.advance_balance_previous || 0;
  const advanceBalanceCurrent = payslipData.advance_balance_current || 0;
  
  // Recalculate total earnings to ensure it's correct (based on paid_days and gross_wage)
  const totalEarnings = paidDays > 0 && grossWage > 0 ? (paidDays / 26) * grossWage : payslipData.total_earnings || 0;
  
  // Extract deductions
  const epf = payslipData.epf || 0;
  const esi = payslipData.esi || 0;
  const professionalTax = payslipData.professional_tax || 0;
  const penalties = payslipData.penalties || 0;
  
  // Use saved advance_recovery if available, otherwise calculate from the difference
  const advanceRecovery = payslipData.advance_recovery !== undefined 
    ? payslipData.advance_recovery 
    : Math.abs(advanceBalancePrevious - advanceBalanceCurrent);
  
  // Use saved total_deductions if available, otherwise recalculate
  const totalDeductions = payslipData.total_deductions !== undefined
    ? payslipData.total_deductions
    : epf + esi + professionalTax + advanceRecovery + penalties;
  
  // Use saved net_salary if available, otherwise recalculate
  const netSalary = payslipData.net_salary !== undefined
    ? payslipData.net_salary
    : totalEarnings - totalDeductions;

  const advanceDates = getAdvanceBalanceDates(monthYear || employee.month_year || "");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Employee Payslip Preview</DialogTitle>
        </DialogHeader>

        <div className="flex gap-2 mb-4">
          <Button onClick={handleDownload} className="gap-2">
            <Download size={16} />
            Download PDF
          </Button>
          <Button onClick={handlePrint} variant="outline" className="gap-2">
            <Printer size={16} />
            Print
          </Button>
        </div>

        <div id="employee-payslip-content" className="bg-white p-8 border-2 border-gray-800">
          <div className="text-center border-b-2 border-gray-800 pb-4 mb-6">
            <h1 className="text-2xl font-bold">PAYSLIP</h1>
            <p className="text-sm text-gray-600 mt-1">Month: {formatMonthYear(monthYear || employee.month_year || "")}</p>
          </div>

          {/* Employee Information */}
          <div className="mb-6">
            <h2 className="text-lg font-bold border-b border-gray-600 pb-2 mb-3">
              Employee Information
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="font-semibold text-gray-700">Name:</span>
                <span className="ml-2">{payslipData.employee_name || employee.employee_name}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Employee ID:</span>
                <span className="ml-2">{payslipData.employee_id || employee.employee_id}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Designation:</span>
                <span className="ml-2">{payslipData.designation || employee.designation}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Department:</span>
                <span className="ml-2">{payslipData.department || employee.department}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Gross Wage:</span>
                <span className="ml-2">₹{grossWage.toLocaleString("en-IN")}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Working Days:</span>
                <span className="ml-2">{workingDays}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Leaves:</span>
                <span className="ml-2">{leaves}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Late Marks:</span>
                <span className="ml-2">{lateMarks}</span>
              </div>
            </div>
          </div>

          {/* Earnings */}
          <div className="mb-6">
            <h2 className="text-lg font-bold border-b border-gray-600 pb-2 mb-3">Earnings</h2>
            <div className="grid grid-cols-1 gap-4">
               <div className="text-right">
                 <span className="font-bold text-lg">Basic Wage:</span>
                 <span className="ml-2 font-bold text-lg">
                   ₹{totalEarnings.toLocaleString("en-IN")}
                 </span>
               </div>
            </div>
          </div>

          {/* Advance Balance */}
          <div className="mb-6">
            <h2 className="text-lg font-bold border-b border-gray-600 pb-2 mb-3">
              Advance Balance
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="font-semibold text-gray-700">As on {advanceDates.previous}:</span>
                <span className="ml-2">₹{advanceBalancePrevious.toLocaleString("en-IN")}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">As on {advanceDates.current}:</span>
                <span className="ml-2">₹{advanceBalanceCurrent.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {/* Days Information */}
          <div className="mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="font-semibold text-gray-700">Paid Days:</span>
                <span className="ml-2">{paidDays}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Remaining Leaves:</span>
                <span className="ml-2">{remainingLeaves}</span>
              </div>
            </div>
          </div>

          {/* Deductions */}
          <div className="mb-6">
            <h2 className="text-lg font-bold border-b border-gray-600 pb-2 mb-3">Deductions</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-semibold text-gray-700">EPF:</span>
                <span>₹{epf.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-gray-700">ESI:</span>
                <span>₹{esi.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-gray-700">Professional Tax:</span>
                <span>₹{professionalTax.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-gray-700">Advance Recovery:</span>
                <span>₹{advanceRecovery.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-gray-700">Penalties:</span>
                <span>₹{penalties.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between pt-2 border-t-2 border-gray-800">
                <span className="font-bold text-lg">Total Deductions:</span>
                <span className="font-bold text-lg">
                  ₹{totalDeductions.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>

          {/* Net Salary */}
          <div className="mt-8 p-4 bg-gray-100 border-2 border-gray-800">
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold">NET SALARY:</span>
              <span className="text-2xl font-bold text-green-700">
                ₹{netSalary.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
