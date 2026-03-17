import { v4 as uuidv4 } from "uuid";
import db from "../../utils/db";
import * as sql from "./sql";
import {
  PayrollEmployee,
  PayrollLabour,
  PayDetails,
  AdvanceLedger,
  Payslip,
  CreatePayrollEmployeeRequest,
  UpdatePayrollEmployeeRequest,
  CreatePayrollLabourRequest,
  UpdatePayrollLabourRequest,
  CreatePayDetailsRequest,
  UpdatePayDetailsRequest,
  CreateAdvanceLedgerRequest,
  UpdateAdvanceLedgerRequest,
  CreatePayslipRequest,
  UpdatePayslipRequest,
} from "../../types/payroll";

// Initialize payroll module - create tables
export async function initializePayrollModule() {
  try {
    await db.query(sql.ENSURE_PAYROLL_EMPLOYEES_TABLE);
    await db.query(sql.ENSURE_PAYROLL_LABOUR_TABLE);
    await db.query(sql.ENSURE_PAY_DETAILS_TABLE);
    // Add penalties column if it doesn't exist (for existing tables)
    try {
      await db.query(sql.ADD_PENALTIES_COLUMN_TO_PAY_DETAILS);
    } catch (err: any) {
      // Ignore error if column already exists
      if (!err?.message?.includes("Duplicate column name")) {
        console.warn("Warning adding penalties column:", err);
      }
    }
    await db.query(sql.ENSURE_ADVANCE_LEDGER_TABLE);
    await db.query(sql.ENSURE_PAYSLIPS_TABLE);
    console.log("✅ Payroll tables initialized");
  } catch (error) {
    console.error("❌ Error initializing payroll tables:", error);
    throw error;
  }
}

// Get monthly attendance data for payroll calculations
async function getMonthlyAttendanceForEmployee(employeeId: string, monthYear: string) {
  const rows = ((await db.query(
    `SELECT * FROM monthly_attendance WHERE employee_id = ? AND month_year = ?`,
    [employeeId, monthYear]
  )) as any)[0];
  return (rows as any[])[0] || null;
}

// Get daily attendance for labour calculations
async function getDailyAttendanceForMonth(employeeId: string, monthYear: string) {
  const rows = ((await db.query(
    `SELECT * FROM daily_attendance 
     WHERE employee_id = ? AND DATE_FORMAT(date, '%Y-%m') = ?
     ORDER BY date ASC`,
    [employeeId, monthYear]
  )) as any)[0];
  return rows as any[];
}

// Get approved leaves for employee in a month
async function getApprovedLeavesForMonth(employeeId: string, employeeName: string, monthYear: string) {
  const rows = ((await db.query(
    `SELECT * FROM hrms_leaves 
     WHERE (employee_id = ? OR employee_name = ?) 
     AND status = 'Approved'
     AND DATE_FORMAT(start_date, '%Y-%m') = ?
     ORDER BY start_date ASC`,
    [employeeId, employeeName, monthYear]
  )) as any)[0];
  return rows as any[];
}

// Get advance ledger for employee
async function getAdvanceLedgerForEmployee(employeeId: string) {
  const rows = ((await db.query(
    `SELECT * FROM advance_ledger WHERE employee_id = ? AND outstanding_balance > 0 ORDER BY date_of_advance DESC`,
    [employeeId]
  )) as any)[0];
  return rows as any[];
}

// Fetch payroll employees
export async function fetch_payroll_employees(filters?: { month_year?: string; employee_id?: string }): Promise<PayrollEmployee[]> {
  const { sql: query, params } = sql.GET_PAYROLL_EMPLOYEES_WITH_FILTERS(filters);
  const rows = ((await db.query(query, params)) as any)[0];
  return (rows as any[]).map((row) => ({
      id: row.id,
      employee_id: row.employee_id,
      employee_name: row.employee_name || "",
      department: row.department || "",
      designation: row.designation || "",
      email: row.email || "",
      salary: Number(row.salary || 0),
      deductions: Number(row.deductions || 0),
      net_pay: Number(row.net_pay || 0),
      month_year: row.month_year,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }));
}

// Fetch payroll employee by ID
export async function fetch_payroll_employee(id: string): Promise<PayrollEmployee | null> {
  const result = ((await db.query(sql.GET_PAYROLL_EMPLOYEE_BY_ID, [id])) as any)[0];
  if (result.length === 0) return null;
  const row = result[0];
  return {
      id: row.id,
      employee_id: row.employee_id,
      employee_name: row.employee_name || "",
      department: row.department || "",
      designation: row.designation || "",
      email: row.email || "",
      salary: Number(row.salary || 0),
      deductions: Number(row.deductions || 0),
      net_pay: Number(row.net_pay || 0),
      month_year: row.month_year,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
}

// Create payroll employee
export async function create_payroll_employee(data: CreatePayrollEmployeeRequest): Promise<PayrollEmployee> {
  const id = uuidv4();
  await db.query(sql.CREATE_PAYROLL_EMPLOYEE, [
    id,
    data.employee_id,
    data.month_year,
    data.salary,
    data.deductions,
    data.net_pay,
  ]);
  const created = await fetch_payroll_employee(id);
  if (!created) throw new Error("Failed to fetch created payroll employee");
  return created;
}

// Update payroll employee
export async function update_payroll_employee(id: string, data: UpdatePayrollEmployeeRequest): Promise<PayrollEmployee> {
  await db.query(sql.UPDATE_PAYROLL_EMPLOYEE, [
    data.employee_id,
    data.month_year,
    data.salary,
    data.deductions,
    data.net_pay,
    id,
  ]);
  const updated = await fetch_payroll_employee(id);
  if (!updated) throw new Error("Failed to fetch updated payroll employee");
  return updated;
}

export async function delete_payroll_employee(id: string): Promise<void> {
  await db.query(sql.DELETE_PAYROLL_EMPLOYEE, [id]);
}

// Fetch payroll labour
export async function fetch_payroll_labour(filters?: { month_year?: string; employee_id?: string }): Promise<PayrollLabour[]> {
  const { sql: query, params } = sql.GET_PAYROLL_LABOUR_WITH_FILTERS(filters);
  const rows = ((await db.query(query, params)) as any)[0];
  return (rows as any[]).map((row) => ({
      id: row.id,
      employee_id: row.employee_id,
      labour_name: row.labour_name || "",
      department: row.department || "",
      designation: row.designation || "",
      email: row.email || "",
      wages_per_day: Number(row.wages_per_day || 0),
      deductions: Number(row.deductions || 0),
      net_pay: Number(row.net_pay || 0),
      month_year: row.month_year,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }));
}

// Fetch payroll labour by ID
export async function fetch_payroll_labour_by_id(id: string): Promise<PayrollLabour | null> {
  const result = ((await db.query(sql.GET_PAYROLL_LABOUR_BY_ID, [id])) as any)[0];
  if (result.length === 0) return null;
  const row = result[0];
  return {
      id: row.id,
      employee_id: row.employee_id,
      labour_name: row.labour_name || "",
      department: row.department || "",
      designation: row.designation || "",
      email: row.email || "",
      wages_per_day: Number(row.wages_per_day || 0),
      deductions: Number(row.deductions || 0),
      net_pay: Number(row.net_pay || 0),
      month_year: row.month_year,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
}

// Create payroll labour
export async function create_payroll_labour(data: CreatePayrollLabourRequest): Promise<PayrollLabour> {
  const id = uuidv4();
  await db.query(sql.CREATE_PAYROLL_LABOUR, [
    id,
    data.employee_id,
    data.month_year,
    data.wages_per_day,
    data.deductions,
    data.net_pay,
  ]);
  const created = await fetch_payroll_labour_by_id(id);
  if (!created) throw new Error("Failed to fetch created payroll labour");
  return created;
}

// Update payroll labour
export async function update_payroll_labour(id: string, data: UpdatePayrollLabourRequest): Promise<PayrollLabour> {
  await db.query(sql.UPDATE_PAYROLL_LABOUR, [
    data.employee_id,
    data.month_year,
    data.wages_per_day,
    data.deductions,
    data.net_pay,
    id,
  ]);
  const updated = await fetch_payroll_labour_by_id(id);
  if (!updated) throw new Error("Failed to fetch updated payroll labour");
  return updated;
}

export async function delete_payroll_labour(id: string): Promise<void> {
  await db.query(sql.DELETE_PAYROLL_LABOUR, [id]);
}

// Fetch pay details
export async function fetch_pay_details(): Promise<PayDetails[]> {
  const rows = ((await db.query(sql.GET_PAY_DETAILS)) as any)[0];
  return (rows as any[]).map((row) => ({
    id: row.id,
    employee_id: row.employee_id,
    employee_name: row.employee_name || "",
    designation: row.designation || "",
    department: row.department || "",
    gross_wage: Number(row.gross_wage || 0),
    basic_wage: Number(row.basic_wage || 0),
    epf: Number(row.epf || 0),
    esi: Number(row.esi || 0),
    professional_tax: Number(row.professional_tax || 0),
    penalties: Number(row.penalties || 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));
}

// Get default pay details structure with employee info
export async function get_default_pay_details_for_employee(employeeId: string): Promise<PayDetails> {
  // Fetch employee data
  const empResult = ((await db.query(
    `SELECT id, name, designation, department FROM employees WHERE id = ?`,
    [employeeId]
  )) as any)[0];
  const employee = empResult.length > 0 ? empResult[0] : null;

  // Try to get pay details from most recent payslip (most accurate)
  let grossWage = 0;
  let basicWage = 0;
  let epf = 0;
  let esi = 0;
  let professionalTax = 0;
  let penalties = 0;
  
  try {
    const payslipResult = ((await db.query(
      `SELECT payslip_data FROM payslips 
       WHERE employee_id = ? AND type = 'employee' 
       ORDER BY month_year DESC LIMIT 1`,
      [employeeId]
    )) as any)[0];
    
    if (payslipResult.length > 0) {
      const payslipData = typeof payslipResult[0].payslip_data === 'string' 
        ? JSON.parse(payslipResult[0].payslip_data) 
        : payslipResult[0].payslip_data;
      
      grossWage = Number(payslipData?.gross_wage || payslipData?.salary || 0);
      basicWage = Number(payslipData?.basic_wage || 0);
      epf = Number(payslipData?.epf || 0);
      esi = Number(payslipData?.esi || 0);
      professionalTax = Number(payslipData?.professional_tax || 0);
      penalties = Number(payslipData?.penalties || 0);
    }
  } catch (err) {
    // Ignore if no payslip exists
  }

  // If no payslip data, try latest payroll employee record
  if (grossWage === 0) {
    try {
      const payrollResult = ((await db.query(
        `SELECT salary, deductions FROM payroll_employees WHERE employee_id = ? ORDER BY month_year DESC LIMIT 1`,
        [employeeId]
      )) as any)[0];
      if (payrollResult.length > 0) {
        grossWage = Number(payrollResult[0].salary || 0);
        basicWage = grossWage;
        const totalDeductions = Number(payrollResult[0].deductions || 0);
        // Estimate deductions breakdown
        epf = totalDeductions > 0 ? Math.round(totalDeductions * 0.7) : 0;
        esi = totalDeductions > 0 ? Math.round(totalDeductions * 0.1) : 0;
        professionalTax = totalDeductions > 0 ? Math.round(totalDeductions * 0.05) : 0;
        penalties = totalDeductions > 0 ? Math.round(totalDeductions * 0.05) : 0;
      }
    } catch (err) {
      // Ignore if no payroll data exists
    }
  }

  return {
    id: "",
    employee_id: employeeId,
    employee_name: employee?.name || employee?.employee_name || "",
    designation: employee?.designation || "",
    department: employee?.department || "",
    gross_wage: grossWage,
    basic_wage: basicWage,
    epf: epf,
    esi: esi,
    professional_tax: professionalTax,
    penalties: penalties,
    created_at: undefined,
    updated_at: undefined,
  };
}

// Fetch pay details by employee ID
export async function fetch_pay_details_by_employee_id(employeeId: string): Promise<PayDetails | null> {
  const result = ((await db.query(sql.GET_PAY_DETAILS_BY_EMPLOYEE_ID, [employeeId])) as any)[0];
  if (result.length === 0) return null;
  const row = result[0];
  return {
    id: row.id,
    employee_id: row.employee_id,
    employee_name: row.employee_name || "",
    designation: row.designation || "",
    department: row.department || "",
    gross_wage: Number(row.gross_wage || 0),
    basic_wage: Number(row.basic_wage || 0),
    epf: Number(row.epf || 0),
    esi: Number(row.esi || 0),
    professional_tax: Number(row.professional_tax || 0),
    penalties: Number(row.penalties || 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

// Fetch pay details by ID
export async function fetch_pay_details_by_id(id: string): Promise<PayDetails | null> {
  const result = ((await db.query(sql.GET_PAY_DETAILS_BY_ID, [id])) as any)[0];
  if (result.length === 0) return null;
  const row = result[0];
  return {
    id: row.id,
    employee_id: row.employee_id,
    employee_name: row.employee_name || "",
    designation: row.designation || "",
    department: row.department || "",
    gross_wage: Number(row.gross_wage || 0),
    basic_wage: Number(row.basic_wage || 0),
    epf: Number(row.epf || 0),
    esi: Number(row.esi || 0),
    professional_tax: Number(row.professional_tax || 0),
    penalties: Number(row.penalties || 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

// Create or update pay details
export async function create_or_update_pay_details(data: CreatePayDetailsRequest): Promise<PayDetails> {
  // Check if pay details exist for this employee
  const existing = await fetch_pay_details_by_employee_id(data.employee_id);
  
  if (existing) {
    // Update existing
    await db.query(sql.UPDATE_PAY_DETAILS, [
      data.employee_id,
      data.gross_wage,
      data.basic_wage,
      data.epf,
      data.esi,
      data.professional_tax,
      data.penalties || 0,
      existing.id,
    ]);
    const updated = await fetch_pay_details_by_id(existing.id);
    if (!updated) throw new Error("Failed to fetch updated pay details");
    return updated;
  } else {
    // Create new
    const id = uuidv4();
    await db.query(sql.CREATE_PAY_DETAILS, [
      id,
      data.employee_id,
      data.gross_wage,
      data.basic_wage,
      data.epf,
      data.esi,
      data.professional_tax,
      data.penalties || 0,
    ]);
    const created = await fetch_pay_details_by_id(id);
    if (!created) throw new Error("Failed to fetch created pay details");
    return created;
  }
}

// Update pay details
export async function update_pay_details(id: string, data: UpdatePayDetailsRequest): Promise<PayDetails> {
  await db.query(sql.UPDATE_PAY_DETAILS, [
    data.employee_id,
    data.gross_wage,
    data.basic_wage,
    data.epf,
    data.esi,
    data.professional_tax,
    data.penalties || 0,
    id,
  ]);
  const updated = await fetch_pay_details_by_id(id);
  if (!updated) throw new Error("Failed to fetch updated pay details");
  return updated;
}

// Fetch advance ledger
export async function fetch_advance_ledger(filters?: { employee_id?: string }): Promise<AdvanceLedger[]> {
  const { sql: query, params } = sql.GET_ADVANCE_LEDGER_WITH_FILTERS(filters);
  const rows = ((await db.query(query, params)) as any)[0];
  return (rows as any[]).map((row) => ({
    id: row.id,
    employee_id: row.employee_id,
    employee_name: row.employee_name || "",
    designation: row.designation || "",
    date_of_advance: row.date_of_advance,
    total_amount: Number(row.total_amount || 0),
    fixed_installment: Number(row.fixed_installment || 0),
    outstanding_balance: Number(row.outstanding_balance || 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));
}

// Fetch advance ledger by ID
export async function fetch_advance_ledger_by_id(id: string): Promise<AdvanceLedger | null> {
  const result = ((await db.query(sql.GET_ADVANCE_LEDGER_BY_ID, [id])) as any)[0];
  if (result.length === 0) return null;
  const row = result[0];
  return {
    id: row.id,
    employee_id: row.employee_id,
    employee_name: row.employee_name || "",
    designation: row.designation || "",
    date_of_advance: row.date_of_advance,
    total_amount: Number(row.total_amount || 0),
    fixed_installment: Number(row.fixed_installment || 0),
    outstanding_balance: Number(row.outstanding_balance || 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

// Create advance ledger
export async function create_advance_ledger(data: CreateAdvanceLedgerRequest): Promise<AdvanceLedger> {
  const id = uuidv4();
  await db.query(sql.CREATE_ADVANCE_LEDGER, [
    id,
    data.employee_id,
    data.date_of_advance,
    data.total_amount,
    data.fixed_installment,
    data.outstanding_balance,
  ]);
  const created = await fetch_advance_ledger_by_id(id);
  if (!created) throw new Error("Failed to fetch created advance ledger");
  return created;
}

// Update advance ledger
export async function update_advance_ledger(id: string, data: UpdateAdvanceLedgerRequest): Promise<AdvanceLedger> {
  await db.query(sql.UPDATE_ADVANCE_LEDGER, [
    data.employee_id,
    data.date_of_advance,
    data.total_amount,
    data.fixed_installment,
    data.outstanding_balance,
    id,
  ]);
  const updated = await fetch_advance_ledger_by_id(id);
  if (!updated) throw new Error("Failed to fetch updated advance ledger");
  return updated;
}

// Delete advance ledger
export async function delete_advance_ledger(id: string): Promise<void> {
  await db.query(sql.DELETE_ADVANCE_LEDGER, [id]);
}

// Fetch payslips
export async function fetch_payslips(filters?: { month_year?: string; employee_id?: string; type?: string }): Promise<Payslip[]> {
  const { sql: query, params } = sql.GET_PAYSLIPS_WITH_FILTERS(filters);
  const rows = ((await db.query(query, params)) as any)[0];
  return (rows as any[]).map((row) => ({
    id: row.id,
    employee_id: row.employee_id,
    employee_name: row.employee_name || "",
    month_year: row.month_year,
    type: row.type,
    payslip_data: typeof row.payslip_data === 'string' ? JSON.parse(row.payslip_data) : row.payslip_data,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));
}

// Fetch payslip by ID
export async function fetch_payslip_by_id(id: string): Promise<Payslip | null> {
  const result = ((await db.query(sql.GET_PAYSLIP_BY_ID, [id])) as any)[0];
  if (result.length === 0) return null;
  const row = result[0];
  return {
    id: row.id,
    employee_id: row.employee_id,
    employee_name: row.employee_name || "",
    month_year: row.month_year,
    type: row.type,
    payslip_data: typeof row.payslip_data === 'string' ? JSON.parse(row.payslip_data) : row.payslip_data,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

// Create payslip
export async function create_payslip(data: CreatePayslipRequest): Promise<Payslip> {
  const id = uuidv4();
  await db.query(sql.CREATE_PAYSLIP, [
    id,
    data.employee_id,
    data.month_year,
    data.type,
    JSON.stringify(data.payslip_data),
  ]);
  const created = await fetch_payslip_by_id(id);
  if (!created) throw new Error("Failed to fetch created payslip");
  return created;
}

// Update payslip
export async function update_payslip(id: string, data: UpdatePayslipRequest): Promise<Payslip> {
  await db.query(sql.UPDATE_PAYSLIP, [
    data.employee_id,
    data.month_year,
    data.type,
    JSON.stringify(data.payslip_data),
    id,
  ]);
  const updated = await fetch_payslip_by_id(id);
  if (!updated) throw new Error("Failed to fetch updated payslip");
  return updated;
}

