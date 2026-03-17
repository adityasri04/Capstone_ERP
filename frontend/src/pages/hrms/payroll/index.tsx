import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PayrollEmployeeTable } from "@/components/tables/payrollEmployeeTable";
import { PayrollLabourTable } from "@/components/tables/payrollLabourTable";
import { employeeColumns } from "./employeeColumns";
import { labourColumns } from "./labourColumns";
import { PayrollEmployee, PayrollLabour } from "@/types/payroll";
import EmployeePDFPreview from "./EmployeePDFPreview";
import { EmployeeEditModal } from "./EmployeeEditModal";
import LabourPDFPreview from "./LabourPDFPreview";
import { LabourEditModal } from "./LabourEditModal";
import { PayrollFiltersModal, PayrollFilters } from "./PayrollFiltersModal";
import { toast } from "sonner";
import { HrmsPageHeader } from "@/components/hrms/HrmsPageHeader";
import { Wallet, Users, HandCoins, Calculator } from "lucide-react";
import { 
  getPayrollEmployees, 
  getPayrollLabour, 
  updatePayrollEmployee, 
  updatePayrollLabour,
  createPayrollEmployee,
  createPayrollLabour,
  deletePayrollEmployee,
  deletePayrollLabour,
  getEmployees,
  getMonthlyAttendances,
  getDailyAttendances,
  getPayDetailsByEmployeeId,
  getAdvanceLedger,
  createPayslip,
} from "@/lib/api";

export default function PayrollMain() {
  const navigate = useNavigate();
  const [selectedMonth, setSelectedMonth] = useState<string>(String(new Date().getMonth() + 1));
  const [selectedYear, setSelectedYear] = useState<string>(String(new Date().getFullYear()));
  const [employeeData, setEmployeeData] = useState<PayrollEmployee[]>([]);
  const [labourData, setLabourData] = useState<PayrollLabour[]>([]);
  const [filteredEmployeeData, setFilteredEmployeeData] = useState<PayrollEmployee[]>([]);
  const [filteredLabourData, setFilteredLabourData] = useState<PayrollLabour[]>([]);
  const [loading, setLoading] = useState(false);

  // Modal states
  const [previewEmployee, setPreviewEmployee] = useState<PayrollEmployee | null>(null);
  const [editEmployee, setEditEmployee] = useState<PayrollEmployee | null>(null);
  const [previewLabour, setPreviewLabour] = useState<PayrollLabour | null>(null);
  const [editLabour, setEditLabour] = useState<PayrollLabour | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<PayrollFilters>({
    department: "",
    designation: "",
    minSalary: "",
    maxSalary: "",
  });

  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }),
    [],
  );

  const payrollSummary = useMemo(() => {
    const employeeCount = filteredEmployeeData.length;
    const labourCount = filteredLabourData.length;

    const employeeNet = filteredEmployeeData.reduce((sum, emp) => sum + Number(emp.net_pay || 0), 0);
    const labourNet = filteredLabourData.reduce((sum, lab) => sum + Number(lab.net_pay || 0), 0);

    return [
      {
        label: "Employees in Cycle",
        value: employeeCount,
        icon: <Users className="h-4 w-4" />,
        tone: "blue" as const,
      },
      {
        label: "Employee Net Pay",
        value: currencyFormatter.format(employeeNet || 0),
        icon: <Wallet className="h-4 w-4" />,
        tone: "green" as const,
      },
      {
        label: "Labour in Cycle",
        value: labourCount,
        icon: <Calculator className="h-4 w-4" />,
        tone: "yellow" as const,
      },
      {
        label: "Labour Net Pay",
        value: currencyFormatter.format(labourNet || 0),
        icon: <HandCoins className="h-4 w-4" />,
        tone: "purple" as const,
      },
    ];
  }, [filteredEmployeeData, filteredLabourData, currencyFormatter]);

  // Sample data - replace with actual API calls
  useEffect(() => {
    loadData();
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    applyFilters();
  }, [employeeData, labourData, filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      const monthYear = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
      
      // Fetch employee payroll data
      let employees = await getPayrollEmployees({ month_year: monthYear });
      employees = employees || [];

      // Fetch labour payroll data
      let labour = await getPayrollLabour({ month_year: monthYear });
      labour = labour || [];

      // If no payroll data exists, auto-populate from attendance
      if (employees.length === 0 && labour.length === 0) {
        const allEmployees = await getEmployees();
        const monthlyAttendance = await getMonthlyAttendances({ month_year: monthYear });
        const dailyAttendance = await getDailyAttendances();
        
        // Group attendance by employee
        const attendanceByEmp = new Map();
        
        // Process monthly attendance
        monthlyAttendance.forEach((att: any) => {
          const empId = att.employee_id || att.employeeId;
          if (!attendanceByEmp.has(empId)) {
            attendanceByEmp.set(empId, {
              employee_id: empId,
              employee_name: att.employee_name || att.employeeName,
              department: att.department || "",
              designation: att.designation || "",
              email: "",
              monthlyAttendance: att,
            });
          }
        });

        // Process daily attendance for the month
        const monthStart = new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1, 1);
        const monthEnd = new Date(parseInt(selectedYear), parseInt(selectedMonth), 0);
        
        dailyAttendance.forEach((att: any) => {
          const attDate = new Date(att.date);
          if (attDate >= monthStart && attDate <= monthEnd) {
            const empId = att.employee_id || att.employeeId;
            if (!attendanceByEmp.has(empId)) {
              attendanceByEmp.set(empId, {
                employee_id: empId,
                employee_name: att.employee_name || att.employeeName,
                department: att.department || "",
                designation: att.designation || "",
                email: "",
                dailyAttendances: [],
              });
            }
            const empData = attendanceByEmp.get(empId);
            if (!empData.dailyAttendances) empData.dailyAttendances = [];
            empData.dailyAttendances.push(att);
          }
        });

        // Match with employee list and create payroll entries
        const employeePayrollData: PayrollEmployee[] = [];
        const labourPayrollData: PayrollLabour[] = [];

        for (const emp of allEmployees) {
          const empId = emp.id || emp.employee_id;
          const attData = attendanceByEmp.get(empId);
          const designation = (emp.designation || "").toLowerCase();
          
          // Get pay details for calculations
          let payDetails: any = null;
          try {
            payDetails = await getPayDetailsByEmployeeId(empId);
          } catch (e) {
            // Pay details may not exist
          }

          // Get advance ledger
          let advances: any[] = [];
          try {
            advances = await getAdvanceLedger({ employee_id: empId });
          } catch (e) {
            // Advance may not exist
          }

          const grossWage = payDetails?.gross_wage || payDetails?.grossWage || 0;
          
          if (designation === "labour") {
            // Calculate labour payroll from daily attendance
            if (attData?.dailyAttendances) {
              const dailyAtts = attData.dailyAttendances;
              const regularDays = dailyAtts.filter((d: any) => d.shift_type === "Regular" || !d.shift_type).length;
              const otHours = dailyAtts.reduce((sum: number, d: any) => sum + (Number(d.ot_hours) || 0), 0);
              const tourDays = dailyAtts.filter((d: any) => d.shift_type === "Tour").length;
              const tourOtHours = dailyAtts.filter((d: any) => 
                d.shift_type === "Tour"
              ).reduce((sum: number, d: any) => sum + (Number(d.ot_hours) || 0), 0);
              
              const wagesPerDay = grossWage / 26; // Assuming 26 working days
              const totalWorkedDays = regularDays + tourDays;
              
              const totalWages = totalWorkedDays * wagesPerDay + (otHours * wagesPerDay / 8) + (tourOtHours * wagesPerDay / 8);
              const totalAdvance = advances.reduce((sum, a) => sum + (Number(a.outstanding_balance) || 0), 0);
              
              labourPayrollData.push({
                id: "",
                employee_id: empId,
                labour_name: emp.name || emp.employee_name || "",
                department: emp.department || "",
                designation: emp.designation || "",
                email: emp.email || "",
                wages_per_day: wagesPerDay,
                deductions: totalAdvance,
                net_pay: totalWages - totalAdvance,
                month_year: monthYear,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              });
            }
          } else {
            // Calculate employee payroll from monthly attendance
            if (attData?.monthlyAttendance) {
              const ma = attData.monthlyAttendance;
              const presentDays = Number(ma.present_days || ma.presentDays || 0);
              const leaves = Number(ma.leaves || 0);
              const paidDays = presentDays + leaves;
              
              const salary = (paidDays / 26) * grossWage;
              
              // Calculate deductions (EPF, ESI, Professional Tax, Advance)
              const epf = (payDetails?.epf || 0) * (paidDays / 26);
              const esi = (payDetails?.esi || 0) * (paidDays / 26);
              const profTax = payDetails?.professional_tax || 0;
              const advanceInstallment = advances.reduce((sum, a) => 
                sum + (Number(a.fixed_installment) || 0), 0
              );
              
              const deductions = epf + esi + profTax + advanceInstallment;
              const netPay = salary - deductions;
              
              employeePayrollData.push({
                id: "",
                employee_id: empId,
                employee_name: emp.name || emp.employee_name || "",
                department: emp.department || "",
                designation: emp.designation || "",
                email: emp.email || "",
                salary: salary,
                deductions: deductions,
                net_pay: netPay,
                month_year: monthYear,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              });
            }
          }
        }

        // Set the auto-populated data (but don't save to backend yet)
        setEmployeeData(employeePayrollData);
        setLabourData(labourPayrollData);
      } else {
        setEmployeeData(employees);
        setLabourData(labour);
      }
    } catch (error: any) {
      console.error("Error loading payroll data:", error);
      toast.error(error?.response?.data?.message || "Failed to load payroll data");
      setEmployeeData([]);
      setLabourData([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filteredEmp = [...employeeData];
    let filteredLab = [...labourData];

    if (filters.department && filters.department !== "all") {
      filteredEmp = filteredEmp.filter(
        (emp) => emp.department.toLowerCase() === filters.department.toLowerCase()
      );
      filteredLab = filteredLab.filter(
        (lab) => lab.department.toLowerCase() === filters.department.toLowerCase()
      );
    }

    if (filters.designation && filters.designation !== "all") {
      filteredEmp = filteredEmp.filter(
        (emp) => emp.designation.toLowerCase() === filters.designation.toLowerCase()
      );
      filteredLab = filteredLab.filter(
        (lab) => lab.designation.toLowerCase() === filters.designation.toLowerCase()
      );
    }

    if (filters.minSalary) {
      const minSal = Number(filters.minSalary);
      filteredEmp = filteredEmp.filter((emp) => emp.salary >= minSal);
      filteredLab = filteredLab.filter((lab) => lab.wages_per_day * 26 >= minSal);
    }

    if (filters.maxSalary) {
      const maxSal = Number(filters.maxSalary);
      filteredEmp = filteredEmp.filter((emp) => emp.salary <= maxSal);
      filteredLab = filteredLab.filter((lab) => lab.wages_per_day * 26 <= maxSal);
    }

    setFilteredEmployeeData(filteredEmp);
    setFilteredLabourData(filteredLab);
  };

  const months = [
    { value: "1", label: "January" },
    { value: "2", label: "February" },
    { value: "3", label: "March" },
    { value: "4", label: "April" },
    { value: "5", label: "May" },
    { value: "6", label: "June" },
    { value: "7", label: "July" },
    { value: "8", label: "August" },
    { value: "9", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => ({
    value: String(currentYear - 5 + i),
    label: String(currentYear - 5 + i),
  }));

  const handleEmployeePreview = (id: string) => {
    const employee = employeeData.find((emp) => emp.id === id);
    if (employee) {
      // Ensure month_year is set from current selection
      const monthYear = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
      setPreviewEmployee({ ...employee, month_year: employee.month_year || monthYear });
    }
  };

  const handleEmployeeEdit = (id: string) => {
    const employee = employeeData.find((emp) => emp.id === id);
    if (employee) {
      // Ensure month_year is set from current selection
      const monthYear = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
      setEditEmployee({ ...employee, month_year: employee.month_year || monthYear });
    }
  };

  const handleEmployeeDelete = async (id: string) => {
    if (!id) {
      toast.info("This payroll entry has not been saved yet. Generate or save it before deleting.");
      return;
    }
    const confirmed = window.confirm("Are you sure you want to delete this employee payroll entry?");
    if (!confirmed) return;
    try {
      await deletePayrollEmployee(id);
      toast.success("Employee payroll entry deleted");
      await loadData();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to delete employee payroll entry");
    }
  };

  const handleLabourPreview = (id: string) => {
    const labour = labourData.find((lab) => lab.id === id);
    if (labour) {
      setPreviewLabour(labour);
    }
  };

  const handleLabourEdit = (id: string) => {
    const labour = labourData.find((lab) => lab.id === id);
    if (labour) {
      setEditLabour(labour);
    }
  };

  const handleLabourDelete = async (id: string) => {
    if (!id) {
      toast.info("This payroll entry has not been saved yet. Generate or save it before deleting.");
      return;
    }
    const confirmed = window.confirm("Are you sure you want to delete this labour payroll entry?");
    if (!confirmed) return;
    try {
      await deletePayrollLabour(id);
      toast.success("Labour payroll entry deleted");
      await loadData();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to delete labour payroll entry");
    }
  };

  const handleEmployeeSave = async (updatedEmployee: PayrollEmployee) => {
    try {
      const monthYear = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
      await updatePayrollEmployee(updatedEmployee.id, {
        employee_id: updatedEmployee.employee_id,
        month_year: monthYear,
        salary: updatedEmployee.salary,
        deductions: updatedEmployee.deductions,
        net_pay: updatedEmployee.net_pay,
      });
      // Refresh data to get updated values from backend
      await loadData();
      toast.success("Employee payroll updated successfully");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to update employee payroll");
    }
  };

  const handleLabourSave = async (updatedLabour: PayrollLabour) => {
    try {
      const monthYear = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
      await updatePayrollLabour(updatedLabour.id, {
        employee_id: updatedLabour.employee_id,
        month_year: monthYear,
        wages_per_day: updatedLabour.wages_per_day,
        deductions: updatedLabour.deductions,
        net_pay: updatedLabour.net_pay,
      });
      // Refresh data to get updated values from backend
      await loadData();
      toast.success("Labour payroll updated successfully");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to update labour payroll");
    }
  };

  const handleGeneratePayslips = async () => {
    try {
      const monthYear = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
      
      // First, ensure payroll records exist
      for (const emp of filteredEmployeeData) {
        try {
          if (!emp.id || emp.id === "") {
            // Create payroll employee record if it doesn't exist
            const created = await createPayrollEmployee({
              employee_id: emp.employee_id,
              month_year: monthYear,
              salary: emp.salary,
              deductions: emp.deductions,
              net_pay: emp.net_pay,
            });
            emp.id = created.id;
          }

          // Get pay details and advance for payslip data
          const payDetails = await getPayDetailsByEmployeeId(emp.employee_id);
          const advances = await getAdvanceLedger({ employee_id: emp.employee_id });
          
          // Create payslip
          await createPayslip({
            employee_id: emp.employee_id,
            month_year: monthYear,
            type: "employee",
            payslip_data: {
              employee_name: emp.employee_name,
              employee_id: emp.employee_id,
              department: emp.department,
              designation: emp.designation,
              gross_wage: payDetails?.gross_wage || 0,
              basic_wage: payDetails?.basic_wage || 0,
              salary: emp.salary,
              epf: payDetails?.epf || 0,
              esi: payDetails?.esi || 0,
              professional_tax: payDetails?.professional_tax || 0,
              advance_recovery: advances.reduce((sum: number, a: { fixed_installment: any; }) => sum + (Number(a.fixed_installment) || 0), 0),
              deductions: emp.deductions,
              net_pay: emp.net_pay,
            },
          });
        } catch (err: any) {
          console.error(`Error generating payslip for ${emp.employee_name}:`, err);
        }
      }
      
      toast.success(`Generated payslips for ${filteredEmployeeData.length} employees`);
      await loadData(); // Refresh data
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to generate payslips");
    }
  };

  const handleGenerateLabourPayslips = async () => {
    try {
      const monthYear = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
      
      // First, ensure payroll records exist
      for (const lab of filteredLabourData) {
        try {
          if (!lab.id || lab.id === "") {
            // Create payroll labour record if it doesn't exist
            const created = await createPayrollLabour({
              employee_id: lab.employee_id,
              month_year: monthYear,
              wages_per_day: lab.wages_per_day,
              deductions: lab.deductions,
              net_pay: lab.net_pay,
            });
            lab.id = created.id;
          }

          // Get advance for payslip data
          const advances = await getAdvanceLedger({ employee_id: lab.employee_id });
          
          // Create payslip
          await createPayslip({
            employee_id: lab.employee_id,
            month_year: monthYear,
            type: "labour",
            payslip_data: {
              labour_name: lab.labour_name,
              employee_id: lab.employee_id,
              department: lab.department,
              designation: lab.designation,
              wages_per_day: lab.wages_per_day,
              total_wages: lab.wages_per_day * 26,
              advance: advances.reduce((sum: number, a: { fixed_installment: any; }) => sum + (Number(a.fixed_installment) || 0), 0),
              deductions: lab.deductions,
              net_pay: lab.net_pay,
            },
          });
        } catch (err: any) {
          console.error(`Error generating payslip for ${lab.labour_name}:`, err);
        }
      }
      
      toast.success(`Generated payslips for ${filteredLabourData.length} labours`);
      await loadData(); // Refresh data
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to generate payslips");
    }
  };

  const employeeCols = employeeColumns(handleEmployeePreview, handleEmployeeEdit, handleEmployeeDelete);
  const labourCols = labourColumns(handleLabourPreview, handleLabourEdit, handleLabourDelete);

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <HrmsPageHeader
          title="Payroll Processing"
          description="Process and manage employee and labour payroll"
          icon={Wallet}
          stats={payrollSummary}
        />

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Tabs defaultValue="employee" className="space-y-6">
            <TabsList className="gap-4">
              <TabsTrigger value="employee">Employee</TabsTrigger>
              <TabsTrigger value="labour">Labour</TabsTrigger>
            </TabsList>

            <TabsContent value="employee" className="space-y-6">
              <div className="flex flex-wrap items-end gap-4 rounded-xl bg-slate-50/80 p-4">
                <div className="flex flex-col gap-2 text-sm text-slate-600">
                  <span className="font-medium text-slate-700">Select Period</span>
                  <div className="flex flex-wrap gap-3">
                    <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                      <SelectTrigger className="h-11 w-full rounded-xl border-slate-200 bg-white sm:w-40">
                        <SelectValue placeholder="Month" />
                      </SelectTrigger>
                      <SelectContent>
                        {months.map((month) => (
                          <SelectItem key={month.value} value={month.value}>
                            {month.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={selectedYear} onValueChange={setSelectedYear}>
                      <SelectTrigger className="h-11 w-full rounded-xl border-slate-200 bg-white sm:w-32">
                        <SelectValue placeholder="Year" />
                      </SelectTrigger>
                      <SelectContent>
                        {years.map((year) => (
                          <SelectItem key={year.value} value={year.value}>
                            {year.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <PayrollEmployeeTable
                columns={employeeCols}
                data={filteredEmployeeData}
                isLoading={loading}
                onGeneratePayslips={handleGeneratePayslips}
                onManagePayDetails={() => navigate("/hrms/payroll/manage-pay-details")}
                onAddAdvanceLedger={() => navigate("/hrms/payroll/add-advance-ledger")}
                onAddSinglePayslip={() => navigate("/hrms/payroll/add-payslip")}
                onOpenFilters={() => setShowFilters(true)}
                searchPlaceholder="Search employee payroll"
                exportFileName="employee-payroll.csv"
              />
            </TabsContent>

            <TabsContent value="labour" className="space-y-6">
              <div className="flex flex-wrap items-end gap-4 rounded-xl bg-slate-50/80 p-4">
                <div className="flex flex-col gap-2 text-sm text-slate-600">
                  <span className="font-medium text-slate-700">Select Period</span>
                  <div className="flex flex-wrap gap-3">
                    <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                      <SelectTrigger className="h-11 w-full rounded-xl border-slate-200 bg-white sm:w-40">
                        <SelectValue placeholder="Month" />
                      </SelectTrigger>
                      <SelectContent>
                        {months.map((month) => (
                          <SelectItem key={month.value} value={month.value}>
                            {month.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={selectedYear} onValueChange={setSelectedYear}>
                      <SelectTrigger className="h-11 w-full rounded-xl border-slate-200 bg-white sm:w-32">
                        <SelectValue placeholder="Year" />
                      </SelectTrigger>
                      <SelectContent>
                        {years.map((year) => (
                          <SelectItem key={year.value} value={year.value}>
                            {year.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <PayrollLabourTable
                columns={labourCols}
                data={filteredLabourData}
                isLoading={loading}
                onGeneratePayslips={handleGenerateLabourPayslips}
                onManagePayDetails={() => navigate("/hrms/payroll/manage-pay-details")}
                onAddAdvanceLedger={() => navigate("/hrms/payroll/add-advance-ledger")}
                onAddSinglePayslip={() => navigate("/hrms/payroll/add-payslip-labour")}
                onOpenFilters={() => setShowFilters(true)}
                searchPlaceholder="Search labour payroll"
                exportFileName="labour-payroll.csv"
              />
            </TabsContent>
          </Tabs>
        </div>

        <EmployeePDFPreview
          isOpen={!!previewEmployee}
          onClose={() => setPreviewEmployee(null)}
          employee={previewEmployee}
        />

        <EmployeeEditModal
          isOpen={!!editEmployee}
          onClose={() => setEditEmployee(null)}
          employee={editEmployee}
          onSave={handleEmployeeSave}
        />

        <LabourPDFPreview
          isOpen={!!previewLabour}
          onClose={() => setPreviewLabour(null)}
          labour={previewLabour}
        />

        <LabourEditModal
          isOpen={!!editLabour}
          onClose={() => setEditLabour(null)}
          labour={editLabour}
          onSave={handleLabourSave}
        />

        <PayrollFiltersModal
          isOpen={showFilters}
          onClose={() => setShowFilters(false)}
          onApplyFilters={setFilters}
          currentFilters={filters}
        />
      </div>
    </div>
  );
}
