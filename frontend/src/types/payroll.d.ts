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
  month_year?: string;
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
  month_year?: string;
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
  total_working_days: number;
  leaves_taken: number;
  total_late_marks: number;
  advance_balance_previous: number;
  advance_balance_current: number;
  basic_wage: number;
  total_earnings: number;
  paid_days: number;
  remaining_leaves: number;
  epf: number;
  esi: number;
  professional_tax: number;
  penalties: number;
  total_deductions: number;
  net_salary: number;
  employer_pf_contribution: number;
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
}

export interface PayslipData {
  employee_name: string;
  employee_id: string;
  designation: string;
  department: string;
  gross_wage: number;
  total_working_days: number;
  leaves_taken: number;
  total_late_marks: number;
  basic_wage: number;
  total_earnings: number;
  advance_balance_previous: number;
  advance_balance_current: number;
  paid_days: number;
  remaining_leaves: number;
  epf: number;
  esi: number;
  professional_tax: number;
  penalties: number;
  total_deductions: number;
  net_salary: number;
  employer_pf_contribution: number;
  advance_recovery: number;
}

export interface LabourPayslipData {
  labour_name: string;
  wages_per_day: number;
  regular_days: number;
  regular_wages: number;
  ot_hours: number;
  ot_wages: number;
  tour_days: number;
  tour_wages: number;
  tour_ot_hours: number;
  tour_ot_wages: number;
  leaves: number;
  leave_wages: number;
  total_worked_days: number;
  total_wages: number;
  ppf: number;
  esi: number;
  professional_tax: number;
  advance: number;
  penalties: number;
  total_deductions: number;
  advance_start: number;
  advance_deduced: number;
  advance_added: number;
  advance_end: number;
  advance_utilised: number;
  net_paid: number;
}
