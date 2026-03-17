import { v4 as uuidv4 } from 'uuid';
import db from '../../utils/db';
import * as sql from './sql';
import {
  LeavePolicyConfig,
  EmployeeLeaveBalance,
  LabourLeaveBalance,
  YearlyWorkingDays,
  LeaveDeductionLog,
  CreateLeavePolicyConfigRequest,
  UpdateLeavePolicyConfigRequest,
  CreateYearlyWorkingDaysRequest,
  UpdateYearlyWorkingDaysRequest,
  GetLeaveBalanceRequest,
} from '../../types/leave_policy';

// Initialize the leave policy module
export async function initializeLeavePolicyModule() {
  try {
    await db.query(sql.ENSURE_LEAVE_POLICY_CONFIG_TABLE);
    await db.query(sql.ENSURE_EMPLOYEE_LEAVE_BALANCE_TABLE);
    await db.query(sql.ENSURE_LABOUR_LEAVE_BALANCE_TABLE);
    await db.query(sql.ENSURE_YEARLY_WORKING_DAYS_TABLE);
    await db.query(sql.ENSURE_LEAVE_DEDUCTION_LOG_TABLE);

    // Initialize default policy configurations if they don't exist
    const [employeeConfigs] = await db.query(
      sql.GET_LEAVE_POLICY_CONFIG_BY_TYPE,
      ['employee']
    ) as [any[], any];

    if (!employeeConfigs || employeeConfigs.length === 0) {
      const employeeConfigId = uuidv4();
      await db.query(sql.CREATE_LEAVE_POLICY_CONFIG, [
        employeeConfigId,
        'employee',
        20, // 20 days annual leave
        5, // 5 late marks threshold
        0.5, // 0.5 day deduction
        true
      ]);
    }

    const [labourConfigs] = await db.query(
      sql.GET_LEAVE_POLICY_CONFIG_BY_TYPE,
      ['labour']
    ) as [any[], any];

    if (!labourConfigs || labourConfigs.length === 0) {
      const labourConfigId = uuidv4();
      await db.query(sql.CREATE_LEAVE_POLICY_CONFIG, [
        labourConfigId,
        'labour',
        0, // Will be calculated based on previous year's working days
        5, // 5 late marks threshold
        0.5, // 0.5 day deduction
        true
      ]);
    }
  } catch (error) {
    console.error('Error initializing leave policy module:', error);
    throw error;
  }
}

// Policy Configuration CRUD
export async function getLeavePolicyConfigs(): Promise<LeavePolicyConfig[]> {
  const [rows] = await db.query(sql.GET_LEAVE_POLICY_CONFIGS) as [any[], any];
  return rows.map(mapLeavePolicyConfig);
}

export async function getLeavePolicyConfigByType(
  employeeType: 'employee' | 'labour'
): Promise<LeavePolicyConfig | null> {
  const [rows] = await db.query(
    sql.GET_LEAVE_POLICY_CONFIG_BY_TYPE,
    [employeeType]
  ) as [any[], any];
  return rows.length > 0 ? mapLeavePolicyConfig(rows[0]) : null;
}

export async function getLeavePolicyConfigById(
  id: string
): Promise<LeavePolicyConfig | null> {
  const [rows] = await db.query(sql.GET_LEAVE_POLICY_CONFIG_BY_ID, [id]) as [any[], any];
  return rows.length > 0 ? mapLeavePolicyConfig(rows[0]) : null;
}

export async function createLeavePolicyConfig(
  data: CreateLeavePolicyConfigRequest
): Promise<LeavePolicyConfig> {
  const id = uuidv4();
  await db.query(sql.CREATE_LEAVE_POLICY_CONFIG, [
    id,
    data.employee_type,
    data.annual_leave_days,
    data.late_marks_threshold,
    data.late_mark_deduction_days,
    data.is_active ?? true,
  ]);
  const created = await getLeavePolicyConfigById(id);
  if (!created) throw new Error('Failed to create leave policy config');
  return created;
}

export async function updateLeavePolicyConfig(
  id: string,
  data: UpdateLeavePolicyConfigRequest
): Promise<LeavePolicyConfig | null> {
  const existing = await getLeavePolicyConfigById(id);
  if (!existing) return null;

  await db.query(sql.UPDATE_LEAVE_POLICY_CONFIG, [
    data.annual_leave_days ?? existing.annual_leave_days,
    data.late_marks_threshold ?? existing.late_marks_threshold,
    data.late_mark_deduction_days ?? existing.late_mark_deduction_days,
    data.is_active ?? existing.is_active,
    id,
  ]);

  return await getLeavePolicyConfigById(id);
}

export async function deleteLeavePolicyConfig(id: string): Promise<boolean> {
  await db.query(sql.DELETE_LEAVE_POLICY_CONFIG, [id]);
  return true;
}

// Yearly Working Days CRUD
export async function getYearlyWorkingDays(): Promise<YearlyWorkingDays[]> {
  const [rows] = await db.query(sql.GET_YEARLY_WORKING_DAYS) as [any[], any];
  return rows.map(mapYearlyWorkingDays);
}

export async function getYearlyWorkingDaysByYear(
  year: number
): Promise<YearlyWorkingDays | null> {
  const [rows] = await db.query(
    sql.GET_YEARLY_WORKING_DAYS_BY_YEAR,
    [year]
  ) as [any[], any];
  return rows.length > 0 ? mapYearlyWorkingDays(rows[0]) : null;
}

export async function createOrUpdateYearlyWorkingDays(
  data: CreateYearlyWorkingDaysRequest
): Promise<YearlyWorkingDays> {
  const existing = await getYearlyWorkingDaysByYear(data.year);
  
  if (existing) {
    await db.query(sql.UPDATE_YEARLY_WORKING_DAYS_BY_YEAR, [
      data.total_working_days,
      data.year,
    ]);
    return (await getYearlyWorkingDaysByYear(data.year))!;
  } else {
    const id = uuidv4();
    await db.query(sql.CREATE_YEARLY_WORKING_DAYS, [
      id,
      data.year,
      data.total_working_days,
    ]);
    const created = await getYearlyWorkingDaysByYear(data.year);
    if (!created) throw new Error('Failed to create yearly working days');
    return created;
  }
}

export async function updateYearlyWorkingDays(
  id: string,
  data: UpdateYearlyWorkingDaysRequest
): Promise<YearlyWorkingDays | null> {
  await db.query(sql.UPDATE_YEARLY_WORKING_DAYS, [
    data.total_working_days,
    id,
  ]);
  const [rows] = await db.query(
    sql.GET_YEARLY_WORKING_DAYS_BY_ID,
    [id]
  ) as [any[], any];
  return rows.length > 0 ? mapYearlyWorkingDays(rows[0]) : null;
}

// Get or create employee leave balance
export async function getOrCreateEmployeeLeaveBalance(
  employeeId: string,
  employeeName: string,
  year: number
): Promise<EmployeeLeaveBalance> {
  const [existingRows] = await db.query(
    sql.GET_EMPLOYEE_LEAVE_BALANCE_BY_EMPLOYEE_AND_YEAR,
    [employeeId, year]
  ) as [any[], any];

  if (existingRows && existingRows.length > 0) {
    return mapEmployeeLeaveBalance(existingRows[0]);
  }

  // Get policy config for employees
  const policy = await getLeavePolicyConfigByType('employee');
  if (!policy || !policy.is_active) {
    throw new Error('Employee leave policy not configured');
  }

  const id = uuidv4();
  const annualLeaveEntitlement = policy.annual_leave_days;
  const remainingLeaves = annualLeaveEntitlement;

  await db.query(sql.CREATE_EMPLOYEE_LEAVE_BALANCE, [
    id,
    employeeId,
    employeeName,
    year,
    annualLeaveEntitlement,
    0, // leaves_taken
    0, // leaves_deducted
    remainingLeaves,
  ]);

  const created = await getEmployeeLeaveBalanceById(id);
  if (!created) throw new Error('Failed to create employee leave balance');
  return created;
}

// Get or create labour leave balance
export async function getOrCreateLabourLeaveBalance(
  employeeId: string,
  employeeName: string,
  year: number
): Promise<LabourLeaveBalance> {
  const [existingRows] = await db.query(
    sql.GET_LABOUR_LEAVE_BALANCE_BY_EMPLOYEE_AND_YEAR,
    [employeeId, year]
  ) as [any[], any];

  if (existingRows && existingRows.length > 0) {
    return mapLabourLeaveBalance(existingRows[0]);
  }

  // Calculate labour leaves based on previous year's working days
  // For 2025, use 2024's working days / 20
  const previousYear = year - 1;
  const previousYearWorkingDays = await getYearlyWorkingDaysByYear(previousYear);
  
  let annualLeaveEntitlement = 0;
  if (previousYearWorkingDays) {
    annualLeaveEntitlement = previousYearWorkingDays.total_working_days / 20;
  } else {
    // Fallback: use policy config if available
    const policy = await getLeavePolicyConfigByType('labour');
    if (policy && policy.is_active && policy.annual_leave_days > 0) {
      annualLeaveEntitlement = policy.annual_leave_days;
    }
  }

  const id = uuidv4();
  const remainingLeaves = annualLeaveEntitlement;

  await db.query(sql.CREATE_LABOUR_LEAVE_BALANCE, [
    id,
    employeeId,
    employeeName,
    year,
    annualLeaveEntitlement,
    0, // leaves_taken
    0, // leaves_deducted
    remainingLeaves,
  ]);

  const created = await getLabourLeaveBalanceById(id);
  if (!created) throw new Error('Failed to create labour leave balance');
  return created;
}

// Get employee leave balances
export async function getEmployeeLeaveBalances(
  filters?: GetLeaveBalanceRequest
): Promise<EmployeeLeaveBalance[]> {
  const queryResult = sql.GET_EMPLOYEE_LEAVE_BALANCES_WITH_FILTERS(filters);
  const [rows] = await db.query(queryResult.sql, queryResult.params) as [any[], any];
  return rows.map(mapEmployeeLeaveBalance);
}

export async function getEmployeeLeaveBalanceById(
  id: string
): Promise<EmployeeLeaveBalance | null> {
  const [rows] = await db.query(
    sql.GET_EMPLOYEE_LEAVE_BALANCE_BY_ID,
    [id]
  ) as [any[], any];
  return rows.length > 0 ? mapEmployeeLeaveBalance(rows[0]) : null;
}

// Get labour leave balances
export async function getLabourLeaveBalances(
  filters?: GetLeaveBalanceRequest
): Promise<LabourLeaveBalance[]> {
  const queryResult = sql.GET_LABOUR_LEAVE_BALANCES_WITH_FILTERS(filters);
  const [rows] = await db.query(queryResult.sql, queryResult.params) as [any[], any];
  return rows.map(mapLabourLeaveBalance);
}

export async function getLabourLeaveBalanceById(
  id: string
): Promise<LabourLeaveBalance | null> {
  const [rows] = await db.query(
    sql.GET_LABOUR_LEAVE_BALANCE_BY_ID,
    [id]
  ) as [any[], any];
  return rows.length > 0 ? mapLabourLeaveBalance(rows[0]) : null;
}

// Calculate and apply leave deductions based on late marks
export async function calculateAndApplyLateMarkDeductions(
  employeeId: string,
  employeeName: string,
  employeeType: 'employee' | 'labour',
  year: number,
  month: number,
  lateMarksCount: number
): Promise<void> {
  // Get policy config
  const policy = await getLeavePolicyConfigByType(employeeType);
  if (!policy || !policy.is_active) {
    return; // No policy configured, skip deduction
  }

  // Check if deduction threshold is met
  if (lateMarksCount < policy.late_marks_threshold) {
    return; // Not enough late marks to trigger deduction
  }

  // Calculate number of deductions (5 late marks = 0.5 day, so 10 late marks = 1 day, etc.)
  const deductionMultiplier = Math.floor(lateMarksCount / policy.late_marks_threshold);
  const deductionDays = deductionMultiplier * policy.late_mark_deduction_days;

  // Get or create leave balance
  let leaveBalance: EmployeeLeaveBalance | LabourLeaveBalance;
  if (employeeType === 'employee') {
    leaveBalance = await getOrCreateEmployeeLeaveBalance(employeeId, employeeName, year);
  } else {
    leaveBalance = await getOrCreateLabourLeaveBalance(employeeId, employeeName, year);
  }

  // Check if deduction already logged for this month
  const deductionQuery = sql.GET_LEAVE_DEDUCTION_LOGS_WITH_FILTERS({
    employee_id: employeeId,
    year,
    month,
    employee_type: employeeType,
  });
  const [existingDeductions] = await db.query(
    deductionQuery.sql,
    deductionQuery.params
  ) as [any[], any];

  // Calculate total deduction for this month (considering multiple deduction logs)
  const totalDeductionThisMonth = existingDeductions.reduce(
    (sum: number, log: any) => sum + Number(log.deduction_days),
    0
  );

  // Only apply new deduction if it's different from what's already logged
  const newDeduction = deductionDays - totalDeductionThisMonth;
  if (newDeduction <= 0) {
    return; // Already deducted or no new deduction needed
  }

  // Log the deduction
  const logId = uuidv4();
  await db.query(sql.CREATE_LEAVE_DEDUCTION_LOG, [
    logId,
    employeeId,
    employeeName,
    employeeType,
    year,
    month,
    lateMarksCount,
    newDeduction,
    `Late marks deduction: ${lateMarksCount} late marks in month ${month}/${year} (threshold: ${policy.late_marks_threshold})`,
  ]);

  // Update leave balance
  const updatedLeavesDeducted = Number(leaveBalance.leaves_deducted) + newDeduction;
  const updatedRemainingLeaves = Math.max(
    0,
    Number(leaveBalance.annual_leave_entitlement) -
      Number(leaveBalance.leaves_taken) -
      updatedLeavesDeducted
  );

  if (employeeType === 'employee') {
    await db.query(sql.UPDATE_EMPLOYEE_LEAVE_BALANCE_BY_EMPLOYEE_AND_YEAR, [
      employeeName,
      leaveBalance.annual_leave_entitlement,
      leaveBalance.leaves_taken,
      updatedLeavesDeducted,
      updatedRemainingLeaves,
      employeeId,
      year,
    ]);
  } else {
    await db.query(sql.UPDATE_LABOUR_LEAVE_BALANCE_BY_EMPLOYEE_AND_YEAR, [
      employeeName,
      leaveBalance.annual_leave_entitlement,
      leaveBalance.leaves_taken,
      updatedLeavesDeducted,
      updatedRemainingLeaves,
      employeeId,
      year,
    ]);
  }
}

// Update leave balance when leave is taken
export async function updateLeaveBalanceOnLeaveTaken(
  employeeId: string,
  employeeName: string,
  employeeType: 'employee' | 'labour',
  year: number,
  leavesTaken: number
): Promise<void> {
  let leaveBalance: EmployeeLeaveBalance | LabourLeaveBalance;
  if (employeeType === 'employee') {
    leaveBalance = await getOrCreateEmployeeLeaveBalance(employeeId, employeeName, year);
  } else {
    leaveBalance = await getOrCreateLabourLeaveBalance(employeeId, employeeName, year);
  }

  const updatedLeavesTaken = Number(leaveBalance.leaves_taken) + leavesTaken;
  const updatedRemainingLeaves = Math.max(
    0,
    Number(leaveBalance.annual_leave_entitlement) -
      updatedLeavesTaken -
      Number(leaveBalance.leaves_deducted)
  );

  if (employeeType === 'employee') {
    await db.query(sql.UPDATE_EMPLOYEE_LEAVE_BALANCE_BY_EMPLOYEE_AND_YEAR, [
      employeeName,
      leaveBalance.annual_leave_entitlement,
      updatedLeavesTaken,
      leaveBalance.leaves_deducted,
      updatedRemainingLeaves,
      employeeId,
      year,
    ]);
  } else {
    await db.query(sql.UPDATE_LABOUR_LEAVE_BALANCE_BY_EMPLOYEE_AND_YEAR, [
      employeeName,
      leaveBalance.annual_leave_entitlement,
      updatedLeavesTaken,
      leaveBalance.leaves_deducted,
      updatedRemainingLeaves,
      employeeId,
      year,
    ]);
  }
}

// Get leave deduction logs
export async function getLeaveDeductionLogs(
  filters?: {
    employee_id?: string;
    year?: number;
    month?: number;
    employee_type?: string;
  }
): Promise<LeaveDeductionLog[]> {
  const queryResult = sql.GET_LEAVE_DEDUCTION_LOGS_WITH_FILTERS(filters);
  const [rows] = await db.query(queryResult.sql, queryResult.params) as [any[], any];
  return rows.map(mapLeaveDeductionLog);
}

// Mapping functions
function mapLeavePolicyConfig(row: any): LeavePolicyConfig {
  return {
    id: row.id,
    employee_type: row.employee_type,
    annual_leave_days: Number(row.annual_leave_days),
    late_marks_threshold: Number(row.late_marks_threshold),
    late_mark_deduction_days: Number(row.late_mark_deduction_days),
    is_active: Boolean(row.is_active),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapEmployeeLeaveBalance(row: any): EmployeeLeaveBalance {
  return {
    id: row.id,
    employee_id: row.employee_id,
    employee_name: row.employee_name || row.name,
    year: Number(row.year),
    annual_leave_entitlement: Number(row.annual_leave_entitlement),
    leaves_taken: Number(row.leaves_taken),
    leaves_deducted: Number(row.leaves_deducted),
    remaining_leaves: Number(row.remaining_leaves),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapLabourLeaveBalance(row: any): LabourLeaveBalance {
  return {
    id: row.id,
    employee_id: row.employee_id,
    employee_name: row.employee_name || row.name,
    year: Number(row.year),
    annual_leave_entitlement: Number(row.annual_leave_entitlement),
    leaves_taken: Number(row.leaves_taken),
    leaves_deducted: Number(row.leaves_deducted),
    remaining_leaves: Number(row.remaining_leaves),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapYearlyWorkingDays(row: any): YearlyWorkingDays {
  return {
    id: row.id,
    year: Number(row.year),
    total_working_days: Number(row.total_working_days),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapLeaveDeductionLog(row: any): LeaveDeductionLog {
  return {
    id: row.id,
    employee_id: row.employee_id,
    employee_name: row.employee_name,
    employee_type: row.employee_type,
    year: Number(row.year),
    month: Number(row.month),
    late_marks_count: Number(row.late_marks_count),
    deduction_days: Number(row.deduction_days),
    reason: row.reason,
    created_at: row.created_at,
  };
}

