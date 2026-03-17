export interface PayrollEmployee {
  id: string;
  employee_id: string;
  employee_name: string;
  department: string;
  designation: string;
  email: string;
  salary: number;
  deductions: number;
  net_pay: number;
  month_year: string;
  created_at?: string;
  updated_at?: string;
}

export interface PayrollLabour {
  id: string;
  employee_id: string;
  labour_name: string;
  department: string;
  designation: string;
  email: string;
  wages_per_day: number;
  deductions: number;
  net_pay: number;
  month_year: string;
  created_at?: string;
  updated_at?: string;
}

export interface PayDetails {
  id: string;
  employee_id: string;
  employee_name: string;
  designation: string;
  department: string;
  gross_wage: number;
  basic_wage: number;
  epf: number;
  esi: number;
  professional_tax: number;
  penalties: number;
  created_at?: string;
  updated_at?: string;
}

export interface AdvanceLedger {
  id: string;
  employee_id: string;
  employee_name: string;
  designation: string;
  date_of_advance: string;
  total_amount: number;
  fixed_installment: number;
  outstanding_balance: number;
  created_at?: string;
  updated_at?: string;
}

export interface Payslip {
  id: string;
  employee_id: string;
  employee_name: string;
  month_year: string;
  type: 'employee' | 'labour';
  payslip_data: any;
  created_at?: string;
  updated_at?: string;
}

export interface CreatePayrollEmployeeRequest {
  employee_id: string;
  month_year: string;
  salary: number;
  deductions: number;
  net_pay: number;
}

export interface UpdatePayrollEmployeeRequest {
  employee_id: string;
  month_year: string;
  salary: number;
  deductions: number;
  net_pay: number;
}

export interface CreatePayrollLabourRequest {
  employee_id: string;
  month_year: string;
  wages_per_day: number;
  deductions: number;
  net_pay: number;
}

export interface UpdatePayrollLabourRequest {
  employee_id: string;
  month_year: string;
  wages_per_day: number;
  deductions: number;
  net_pay: number;
}

export interface CreatePayDetailsRequest {
  employee_id: string;
  gross_wage: number;
  basic_wage: number;
  epf: number;
  esi: number;
  professional_tax: number;
  penalties?: number;
}

export interface UpdatePayDetailsRequest {
  employee_id: string;
  gross_wage: number;
  basic_wage: number;
  epf: number;
  esi: number;
  professional_tax: number;
  penalties?: number;
}

export interface CreateAdvanceLedgerRequest {
  employee_id: string;
  date_of_advance: string;
  total_amount: number;
  fixed_installment: number;
  outstanding_balance: number;
}

export interface UpdateAdvanceLedgerRequest {
  employee_id: string;
  date_of_advance: string;
  total_amount: number;
  fixed_installment: number;
  outstanding_balance: number;
}

export interface CreatePayslipRequest {
  employee_id: string;
  month_year: string;
  type: 'employee' | 'labour';
  payslip_data: any;
}

export interface UpdatePayslipRequest {
  employee_id: string;
  month_year: string;
  type: 'employee' | 'labour';
  payslip_data: any;
}

