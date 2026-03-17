// SQL queries for Leave and Attendance Policy

export const ENSURE_LEAVE_POLICY_CONFIG_TABLE = `
  CREATE TABLE IF NOT EXISTS leave_policy_config (
    id CHAR(36) PRIMARY KEY,
    employee_type ENUM('employee', 'labour') NOT NULL,
    annual_leave_days DECIMAL(5,2) NOT NULL,
    late_marks_threshold INT NOT NULL DEFAULT 5,
    late_mark_deduction_days DECIMAL(5,2) NOT NULL DEFAULT 0.5,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_employee_type (employee_type)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

export const ENSURE_EMPLOYEE_LEAVE_BALANCE_TABLE = `
  CREATE TABLE IF NOT EXISTS employee_leave_balance (
    id CHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL,
    employee_name VARCHAR(255) NOT NULL,
    year INT NOT NULL,
    annual_leave_entitlement DECIMAL(5,2) NOT NULL DEFAULT 0,
    leaves_taken DECIMAL(5,2) NOT NULL DEFAULT 0,
    leaves_deducted DECIMAL(5,2) NOT NULL DEFAULT 0,
    remaining_leaves DECIMAL(5,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_employee_year (employee_id, year)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

export const ENSURE_LABOUR_LEAVE_BALANCE_TABLE = `
  CREATE TABLE IF NOT EXISTS labour_leave_balance (
    id CHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL,
    employee_name VARCHAR(255) NOT NULL,
    year INT NOT NULL,
    annual_leave_entitlement DECIMAL(5,2) NOT NULL DEFAULT 0,
    leaves_taken DECIMAL(5,2) NOT NULL DEFAULT 0,
    leaves_deducted DECIMAL(5,2) NOT NULL DEFAULT 0,
    remaining_leaves DECIMAL(5,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_labour_year (employee_id, year)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

export const ENSURE_YEARLY_WORKING_DAYS_TABLE = `
  CREATE TABLE IF NOT EXISTS yearly_working_days (
    id CHAR(36) PRIMARY KEY,
    year INT NOT NULL UNIQUE,
    total_working_days INT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

export const ENSURE_LEAVE_DEDUCTION_LOG_TABLE = `
  CREATE TABLE IF NOT EXISTS leave_deduction_log (
    id CHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL,
    employee_name VARCHAR(255) NOT NULL,
    employee_type ENUM('employee', 'labour') NOT NULL,
    year INT NOT NULL,
    month INT NOT NULL,
    late_marks_count INT NOT NULL,
    deduction_days DECIMAL(5,2) NOT NULL,
    reason TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_employee_year_month (employee_id, year, month)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

// Leave Policy Config Queries
export const GET_LEAVE_POLICY_CONFIGS = `
  SELECT * FROM leave_policy_config ORDER BY employee_type
`;

export const GET_LEAVE_POLICY_CONFIG_BY_TYPE = `
  SELECT * FROM leave_policy_config WHERE employee_type = ? LIMIT 1
`;

export const GET_LEAVE_POLICY_CONFIG_BY_ID = `
  SELECT * FROM leave_policy_config WHERE id = ? LIMIT 1
`;

export const CREATE_LEAVE_POLICY_CONFIG = `
  INSERT INTO leave_policy_config (
    id, employee_type, annual_leave_days, late_marks_threshold,
    late_mark_deduction_days, is_active
  ) VALUES (?, ?, ?, ?, ?, ?)
`;

export const UPDATE_LEAVE_POLICY_CONFIG = `
  UPDATE leave_policy_config SET
    annual_leave_days = ?,
    late_marks_threshold = ?,
    late_mark_deduction_days = ?,
    is_active = ?
  WHERE id = ?
`;

export const DELETE_LEAVE_POLICY_CONFIG = `
  DELETE FROM leave_policy_config WHERE id = ?
`;

// Employee Leave Balance Queries
export const GET_EMPLOYEE_LEAVE_BALANCES = `
  SELECT 
    elb.*,
    e.name as employee_name,
    e.designation,
    e.department
  FROM employee_leave_balance elb
  LEFT JOIN employees e ON elb.employee_id = e.id
  WHERE 1=1
`;

export function GET_EMPLOYEE_LEAVE_BALANCES_WITH_FILTERS(filters?: { employee_id?: string; year?: number }) {
  let base = `
    SELECT 
      elb.*,
      e.name as employee_name,
      e.designation,
      e.department
    FROM employee_leave_balance elb
    LEFT JOIN employees e ON elb.employee_id = e.id
    WHERE 1=1
  `;
  const params: any[] = [];
  if (filters?.employee_id) {
    base += ` AND elb.employee_id = ?`;
    params.push(filters.employee_id);
  }
  if (filters?.year) {
    base += ` AND elb.year = ?`;
    params.push(filters.year);
  }
  base += ` ORDER BY elb.year DESC, elb.employee_name`;
  return { sql: base, params };
}

export const GET_EMPLOYEE_LEAVE_BALANCE_BY_ID = `
  SELECT 
    elb.*,
    e.name as employee_name,
    e.designation,
    e.department
  FROM employee_leave_balance elb
  LEFT JOIN employees e ON elb.employee_id = e.id
  WHERE elb.id = ?
`;

export const GET_EMPLOYEE_LEAVE_BALANCE_BY_EMPLOYEE_AND_YEAR = `
  SELECT * FROM employee_leave_balance
  WHERE employee_id = ? AND year = ?
  LIMIT 1
`;

export const CREATE_EMPLOYEE_LEAVE_BALANCE = `
  INSERT INTO employee_leave_balance (
    id, employee_id, employee_name, year, annual_leave_entitlement,
    leaves_taken, leaves_deducted, remaining_leaves
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`;

export const UPDATE_EMPLOYEE_LEAVE_BALANCE = `
  UPDATE employee_leave_balance SET
    employee_name = ?,
    annual_leave_entitlement = ?,
    leaves_taken = ?,
    leaves_deducted = ?,
    remaining_leaves = ?
  WHERE id = ?
`;

export const UPDATE_EMPLOYEE_LEAVE_BALANCE_BY_EMPLOYEE_AND_YEAR = `
  UPDATE employee_leave_balance SET
    employee_name = ?,
    annual_leave_entitlement = ?,
    leaves_taken = ?,
    leaves_deducted = ?,
    remaining_leaves = ?
  WHERE employee_id = ? AND year = ?
`;

// Labour Leave Balance Queries
export const GET_LABOUR_LEAVE_BALANCES = `
  SELECT 
    llb.*,
    e.name as employee_name,
    e.designation,
    e.department
  FROM labour_leave_balance llb
  LEFT JOIN employees e ON llb.employee_id = e.id
  WHERE 1=1
`;

export function GET_LABOUR_LEAVE_BALANCES_WITH_FILTERS(filters?: { employee_id?: string; year?: number }) {
  let base = `
    SELECT 
      llb.*,
      e.name as employee_name,
      e.designation,
      e.department
    FROM labour_leave_balance llb
    LEFT JOIN employees e ON llb.employee_id = e.id
    WHERE 1=1
  `;
  const params: any[] = [];
  if (filters?.employee_id) {
    base += ` AND llb.employee_id = ?`;
    params.push(filters.employee_id);
  }
  if (filters?.year) {
    base += ` AND llb.year = ?`;
    params.push(filters.year);
  }
  base += ` ORDER BY llb.year DESC, llb.employee_name`;
  return { sql: base, params };
}

export const GET_LABOUR_LEAVE_BALANCE_BY_ID = `
  SELECT 
    llb.*,
    e.name as employee_name,
    e.designation,
    e.department
  FROM labour_leave_balance llb
  LEFT JOIN employees e ON llb.employee_id = e.id
  WHERE llb.id = ?
`;

export const GET_LABOUR_LEAVE_BALANCE_BY_EMPLOYEE_AND_YEAR = `
  SELECT * FROM labour_leave_balance
  WHERE employee_id = ? AND year = ?
  LIMIT 1
`;

export const CREATE_LABOUR_LEAVE_BALANCE = `
  INSERT INTO labour_leave_balance (
    id, employee_id, employee_name, year, annual_leave_entitlement,
    leaves_taken, leaves_deducted, remaining_leaves
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`;

export const UPDATE_LABOUR_LEAVE_BALANCE = `
  UPDATE labour_leave_balance SET
    employee_name = ?,
    annual_leave_entitlement = ?,
    leaves_taken = ?,
    leaves_deducted = ?,
    remaining_leaves = ?
  WHERE id = ?
`;

export const UPDATE_LABOUR_LEAVE_BALANCE_BY_EMPLOYEE_AND_YEAR = `
  UPDATE labour_leave_balance SET
    employee_name = ?,
    annual_leave_entitlement = ?,
    leaves_taken = ?,
    leaves_deducted = ?,
    remaining_leaves = ?
  WHERE employee_id = ? AND year = ?
`;

// Yearly Working Days Queries
export const GET_YEARLY_WORKING_DAYS = `
  SELECT * FROM yearly_working_days ORDER BY year DESC
`;

export const GET_YEARLY_WORKING_DAYS_BY_YEAR = `
  SELECT * FROM yearly_working_days WHERE year = ? LIMIT 1
`;

export const GET_YEARLY_WORKING_DAYS_BY_ID = `
  SELECT * FROM yearly_working_days WHERE id = ? LIMIT 1
`;

export const CREATE_YEARLY_WORKING_DAYS = `
  INSERT INTO yearly_working_days (id, year, total_working_days)
  VALUES (?, ?, ?)
`;

export const UPDATE_YEARLY_WORKING_DAYS = `
  UPDATE yearly_working_days SET
    total_working_days = ?
  WHERE id = ?
`;

export const UPDATE_YEARLY_WORKING_DAYS_BY_YEAR = `
  UPDATE yearly_working_days SET
    total_working_days = ?
  WHERE year = ?
`;

export const DELETE_YEARLY_WORKING_DAYS = `
  DELETE FROM yearly_working_days WHERE id = ?
`;

// Leave Deduction Log Queries
export const GET_LEAVE_DEDUCTION_LOGS = `
  SELECT * FROM leave_deduction_log
  WHERE 1=1
`;

export function GET_LEAVE_DEDUCTION_LOGS_WITH_FILTERS(filters?: {
  employee_id?: string;
  year?: number;
  month?: number;
  employee_type?: string;
}) {
  let base = `SELECT * FROM leave_deduction_log WHERE 1=1`;
  const params: any[] = [];
  if (filters?.employee_id) {
    base += ` AND employee_id = ?`;
    params.push(filters.employee_id);
  }
  if (filters?.year) {
    base += ` AND year = ?`;
    params.push(filters.year);
  }
  if (filters?.month) {
    base += ` AND month = ?`;
    params.push(filters.month);
  }
  if (filters?.employee_type) {
    base += ` AND employee_type = ?`;
    params.push(filters.employee_type);
  }
  base += ` ORDER BY year DESC, month DESC, created_at DESC`;
  return { sql: base, params };
}

export const GET_LEAVE_DEDUCTION_LOG_BY_ID = `
  SELECT * FROM leave_deduction_log WHERE id = ?
`;

export const CREATE_LEAVE_DEDUCTION_LOG = `
  INSERT INTO leave_deduction_log (
    id, employee_id, employee_name, employee_type, year, month,
    late_marks_count, deduction_days, reason
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

