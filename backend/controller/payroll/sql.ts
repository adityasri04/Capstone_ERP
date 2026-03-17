
export const ENSURE_PAYROLL_EMPLOYEES_TABLE = `
  CREATE TABLE IF NOT EXISTS payroll_employees (
    id CHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL,
    month_year VARCHAR(7) NOT NULL, -- YYYY-MM
    salary DECIMAL(10,2) NOT NULL DEFAULT 0,
    deductions DECIMAL(10,2) NOT NULL DEFAULT 0,
    net_pay DECIMAL(10,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_employee_month (employee_id, month_year),
    INDEX idx_month_year (month_year)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

export const ENSURE_PAYROLL_LABOUR_TABLE = `
  CREATE TABLE IF NOT EXISTS payroll_labour (
    id CHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL,
    month_year VARCHAR(7) NOT NULL, -- YYYY-MM
    wages_per_day DECIMAL(10,2) NOT NULL DEFAULT 0,
    deductions DECIMAL(10,2) NOT NULL DEFAULT 0,
    net_pay DECIMAL(10,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_employee_month (employee_id, month_year),
    INDEX idx_month_year (month_year)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

export const ENSURE_PAY_DETAILS_TABLE = `
  CREATE TABLE IF NOT EXISTS pay_details (
    id CHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL UNIQUE,
    gross_wage DECIMAL(10,2) NOT NULL DEFAULT 0,
    basic_wage DECIMAL(10,2) NOT NULL DEFAULT 0,
    epf DECIMAL(10,2) NOT NULL DEFAULT 0,
    esi DECIMAL(10,2) NOT NULL DEFAULT 0,
    professional_tax DECIMAL(10,2) NOT NULL DEFAULT 0,
    penalties DECIMAL(10,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_employee_id (employee_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

export const ADD_PENALTIES_COLUMN_TO_PAY_DETAILS = `
  ALTER TABLE pay_details 
  ADD COLUMN penalties DECIMAL(10,2) NOT NULL DEFAULT 0;
`;

export const ENSURE_ADVANCE_LEDGER_TABLE = `
  CREATE TABLE IF NOT EXISTS advance_ledger (
    id CHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL,
    date_of_advance DATE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    fixed_installment DECIMAL(10,2) NOT NULL DEFAULT 0,
    outstanding_balance DECIMAL(10,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_employee_id (employee_id),
    INDEX idx_date (date_of_advance)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

export const ENSURE_PAYSLIPS_TABLE = `
  CREATE TABLE IF NOT EXISTS payslips (
    id CHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL,
    month_year VARCHAR(7) NOT NULL,
    type ENUM('employee', 'labour') NOT NULL,
    payslip_data JSON NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_employee_month (employee_id, month_year),
    INDEX idx_month_year (month_year),
    INDEX idx_type (type)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

// Payroll Employees
export const GET_PAYROLL_EMPLOYEES = `
  SELECT 
    pe.id,
    pe.employee_id,
    e.name as employee_name,
    e.department,
    e.designation,
    e.email,
    pe.salary,
    pe.deductions,
    pe.net_pay,
    pe.month_year,
    pe.created_at,
    pe.updated_at
  FROM payroll_employees pe
  LEFT JOIN employees e ON pe.employee_id = e.id
  WHERE 1=1
`;

export function GET_PAYROLL_EMPLOYEES_WITH_FILTERS(filters?: { month_year?: string; employee_id?: string }) {
  let sql = GET_PAYROLL_EMPLOYEES;
  const params: any[] = [];
  
  if (filters?.month_year) {
    sql += ` AND pe.month_year = ?`;
    params.push(filters.month_year);
  }
  
  if (filters?.employee_id) {
    sql += ` AND pe.employee_id = ?`;
    params.push(filters.employee_id);
  }
  
  sql += ` ORDER BY pe.month_year DESC, e.name ASC`;
  
  return { sql, params };
}

export const GET_PAYROLL_EMPLOYEE_BY_ID = `
  SELECT 
    pe.id,
    pe.employee_id,
    e.name as employee_name,
    e.department,
    e.designation,
    e.email,
    pe.salary,
    pe.deductions,
    pe.net_pay,
    pe.month_year,
    pe.created_at,
    pe.updated_at
  FROM payroll_employees pe
  LEFT JOIN employees e ON pe.employee_id = e.id
  WHERE pe.id = ?
`;

export const CREATE_PAYROLL_EMPLOYEE = `
  INSERT INTO payroll_employees (
    id, employee_id, month_year, salary, deductions, net_pay
  ) VALUES (?, ?, ?, ?, ?, ?)
`;

export const UPDATE_PAYROLL_EMPLOYEE = `
  UPDATE payroll_employees SET
    employee_id = ?,
    month_year = ?,
    salary = ?,
    deductions = ?,
    net_pay = ?
  WHERE id = ?
`;

export const DELETE_PAYROLL_EMPLOYEE = `
  DELETE FROM payroll_employees WHERE id = ?
`;

// Payroll Labour
export const GET_PAYROLL_LABOUR = `
  SELECT 
    pl.id,
    pl.employee_id,
    e.name as labour_name,
    e.department,
    e.designation,
    e.email,
    pl.wages_per_day,
    pl.deductions,
    pl.net_pay,
    pl.month_year,
    pl.created_at,
    pl.updated_at
  FROM payroll_labour pl
  LEFT JOIN employees e ON pl.employee_id = e.id
  WHERE 1=1
`;

export function GET_PAYROLL_LABOUR_WITH_FILTERS(filters?: { month_year?: string; employee_id?: string }) {
  let sql = GET_PAYROLL_LABOUR;
  const params: any[] = [];
  
  if (filters?.month_year) {
    sql += ` AND pl.month_year = ?`;
    params.push(filters.month_year);
  }
  
  if (filters?.employee_id) {
    sql += ` AND pl.employee_id = ?`;
    params.push(filters.employee_id);
  }
  
  sql += ` ORDER BY pl.month_year DESC, e.name ASC`;
  
  return { sql, params };
}

export const GET_PAYROLL_LABOUR_BY_ID = `
  SELECT 
    pl.id,
    pl.employee_id,
    e.name as labour_name,
    e.department,
    e.designation,
    e.email,
    pl.wages_per_day,
    pl.deductions,
    pl.net_pay,
    pl.month_year,
    pl.created_at,
    pl.updated_at
  FROM payroll_labour pl
  LEFT JOIN employees e ON pl.employee_id = e.id
  WHERE pl.id = ?
`;

export const CREATE_PAYROLL_LABOUR = `
  INSERT INTO payroll_labour (
    id, employee_id, month_year, wages_per_day, deductions, net_pay
  ) VALUES (?, ?, ?, ?, ?, ?)
`;

export const UPDATE_PAYROLL_LABOUR = `
  UPDATE payroll_labour SET
    employee_id = ?,
    month_year = ?,
    wages_per_day = ?,
    deductions = ?,
    net_pay = ?
  WHERE id = ?
`;

export const DELETE_PAYROLL_LABOUR = `
  DELETE FROM payroll_labour WHERE id = ?
`;

// Pay Details
export const GET_PAY_DETAILS = `
  SELECT 
    pd.id,
    pd.employee_id,
    e.name as employee_name,
    e.designation,
    e.department,
    pd.gross_wage,
    pd.basic_wage,
    pd.epf,
    pd.esi,
    pd.professional_tax,
    pd.penalties,
    pd.created_at,
    pd.updated_at
  FROM pay_details pd
  LEFT JOIN employees e ON pd.employee_id = e.id
  ORDER BY e.name ASC
`;

export const GET_PAY_DETAILS_BY_EMPLOYEE_ID = `
  SELECT 
    pd.id,
    pd.employee_id,
    e.name as employee_name,
    e.designation,
    e.department,
    pd.gross_wage,
    pd.basic_wage,
    pd.epf,
    pd.esi,
    pd.professional_tax,
    pd.penalties,
    pd.created_at,
    pd.updated_at
  FROM pay_details pd
  LEFT JOIN employees e ON pd.employee_id = e.id
  WHERE pd.employee_id = ?
`;

export const GET_PAY_DETAILS_BY_ID = `
  SELECT 
    pd.id,
    pd.employee_id,
    e.name as employee_name,
    e.designation,
    e.department,
    pd.gross_wage,
    pd.basic_wage,
    pd.epf,
    pd.esi,
    pd.professional_tax,
    pd.penalties,
    pd.created_at,
    pd.updated_at
  FROM pay_details pd
  LEFT JOIN employees e ON pd.employee_id = e.id
  WHERE pd.id = ?
`;

export const CREATE_PAY_DETAILS = `
  INSERT INTO pay_details (
    id, employee_id, gross_wage, basic_wage, epf, esi, professional_tax, penalties
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`;

export const UPDATE_PAY_DETAILS = `
  UPDATE pay_details SET
    employee_id = ?,
    gross_wage = ?,
    basic_wage = ?,
    epf = ?,
    esi = ?,
    professional_tax = ?,
    penalties = ?
  WHERE id = ?
`;

// Advance Ledger
export const GET_ADVANCE_LEDGER = `
  SELECT 
    al.id,
    al.employee_id,
    e.name as employee_name,
    e.designation,
    al.date_of_advance,
    al.total_amount,
    al.fixed_installment,
    al.outstanding_balance,
    al.created_at,
    al.updated_at
  FROM advance_ledger al
  LEFT JOIN employees e ON al.employee_id = e.id
  WHERE 1=1
`;

export function GET_ADVANCE_LEDGER_WITH_FILTERS(filters?: { employee_id?: string }) {
  let sql = GET_ADVANCE_LEDGER;
  const params: any[] = [];
  
  if (filters?.employee_id) {
    sql += ` AND al.employee_id = ?`;
    params.push(filters.employee_id);
  }
  
  sql += ` ORDER BY al.date_of_advance DESC, e.name ASC`;
  
  return { sql, params };
}

export const GET_ADVANCE_LEDGER_BY_ID = `
  SELECT 
    al.id,
    al.employee_id,
    e.name as employee_name,
    e.designation,
    al.date_of_advance,
    al.total_amount,
    al.fixed_installment,
    al.outstanding_balance,
    al.created_at,
    al.updated_at
  FROM advance_ledger al
  LEFT JOIN employees e ON al.employee_id = e.id
  WHERE al.id = ?
`;

export const CREATE_ADVANCE_LEDGER = `
  INSERT INTO advance_ledger (
    id, employee_id, date_of_advance, total_amount, fixed_installment, outstanding_balance
  ) VALUES (?, ?, ?, ?, ?, ?)
`;

export const UPDATE_ADVANCE_LEDGER = `
  UPDATE advance_ledger SET
    employee_id = ?,
    date_of_advance = ?,
    total_amount = ?,
    fixed_installment = ?,
    outstanding_balance = ?
  WHERE id = ?
`;

export const DELETE_ADVANCE_LEDGER = `
  DELETE FROM advance_ledger WHERE id = ?
`;

// Payslips
export const GET_PAYSLIPS = `
  SELECT 
    ps.id,
    ps.employee_id,
    e.name as employee_name,
    ps.month_year,
    ps.type,
    ps.payslip_data,
    ps.created_at,
    ps.updated_at
  FROM payslips ps
  LEFT JOIN employees e ON ps.employee_id = e.id
  WHERE 1=1
`;

export function GET_PAYSLIPS_WITH_FILTERS(filters?: { month_year?: string; employee_id?: string; type?: string }) {
  let sql = GET_PAYSLIPS;
  const params: any[] = [];
  
  if (filters?.month_year) {
    sql += ` AND ps.month_year = ?`;
    params.push(filters.month_year);
  }
  
  if (filters?.employee_id) {
    sql += ` AND ps.employee_id = ?`;
    params.push(filters.employee_id);
  }
  
  if (filters?.type) {
    sql += ` AND ps.type = ?`;
    params.push(filters.type);
  }
  
  sql += ` ORDER BY ps.month_year DESC, e.name ASC`;
  
  return { sql, params };
}

export const GET_PAYSLIP_BY_ID = `
  SELECT 
    ps.id,
    ps.employee_id,
    e.name as employee_name,
    ps.month_year,
    ps.type,
    ps.payslip_data,
    ps.created_at,
    ps.updated_at
  FROM payslips ps
  LEFT JOIN employees e ON ps.employee_id = e.id
  WHERE ps.id = ?
`;

export const CREATE_PAYSLIP = `
  INSERT INTO payslips (
    id, employee_id, month_year, type, payslip_data
  ) VALUES (?, ?, ?, ?, ?)
`;

export const UPDATE_PAYSLIP = `
  UPDATE payslips SET
    employee_id = ?,
    month_year = ?,
    type = ?,
    payslip_data = ?
  WHERE id = ?
`;

