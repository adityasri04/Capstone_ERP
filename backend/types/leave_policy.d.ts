export type EmployeeType = 'employee' | 'labour';

export interface LeavePolicyConfig {
  id: string;
  employee_type: EmployeeType;
  annual_leave_days: number;
  late_marks_threshold: number; // Number of late marks that trigger deduction
  late_mark_deduction_days: number; // Days deducted per threshold
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface EmployeeLeaveBalance {
  id: string;
  employee_id: string;
  employee_name: string;
  year: number;
  annual_leave_entitlement: number;
  leaves_taken: number;
  leaves_deducted: number; // Due to late marks
  remaining_leaves: number;
  created_at: Date;
  updated_at: Date;
}

export interface LabourLeaveBalance {
  id: string;
  employee_id: string;
  employee_name: string;
  year: number;
  annual_leave_entitlement: number;
  leaves_taken: number;
  leaves_deducted: number; // Due to late marks
  remaining_leaves: number;
  created_at: Date;
  updated_at: Date;
}

export interface YearlyWorkingDays {
  id: string;
  year: number;
  total_working_days: number;
  created_at: Date;
  updated_at: Date;
}

export interface LeaveDeductionLog {
  id: string;
  employee_id: string;
  employee_name: string;
  employee_type: EmployeeType;
  year: number;
  month: number; // 1-12
  late_marks_count: number;
  deduction_days: number;
  reason: string;
  created_at: Date;
}

export interface CreateLeavePolicyConfigRequest {
  employee_type: EmployeeType;
  annual_leave_days: number;
  late_marks_threshold: number;
  late_mark_deduction_days: number;
  is_active?: boolean;
}

export interface UpdateLeavePolicyConfigRequest {
  annual_leave_days?: number;
  late_marks_threshold?: number;
  late_mark_deduction_days?: number;
  is_active?: boolean;
}

export interface CreateYearlyWorkingDaysRequest {
  year: number;
  total_working_days: number;
}

export interface UpdateYearlyWorkingDaysRequest {
  total_working_days: number;
}

export interface GetLeaveBalanceRequest {
  employee_id?: string;
  year?: number;
  employee_type?: EmployeeType;
}

