// SQL queries for Attendance Management

export const ENSURE_DAILY_ATTENDANCE_TABLE = `
  CREATE TABLE IF NOT EXISTS daily_attendance (
    id CHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL,
    date DATE NOT NULL,
    status ENUM('Present','Absent','On Leave') NOT NULL,
    shift_type VARCHAR(50) NOT NULL DEFAULT 'General',
    scheduled_in TIME NULL,
    scheduled_out TIME NULL,
    actual_in TIME NULL,
    actual_out TIME NULL,
    ot_hours DECIMAL(6,2) NULL DEFAULT 0,
    tour_ot_hours DECIMAL(6,2) NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

export const ENSURE_MONTHLY_ATTENDANCE_TABLE = `
  CREATE TABLE IF NOT EXISTS monthly_attendance (
    id CHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL,
    month_year VARCHAR(7) NOT NULL, -- YYYY-MM
    total_days INT NOT NULL DEFAULT 0,
    present_days INT NOT NULL DEFAULT 0,
    present_percentage DECIMAL(5,2) NOT NULL DEFAULT 0,
    score DECIMAL(6,2) NOT NULL DEFAULT 0,
    late_marks INT NOT NULL DEFAULT 0,
    late_marks_score DECIMAL(6,2) NOT NULL DEFAULT 0,
    leaves INT NOT NULL DEFAULT 0,
    leaves_score DECIMAL(6,2) NOT NULL DEFAULT 0,
    absenteeism INT NOT NULL DEFAULT 0,
    total_score DECIMAL(6,2) NOT NULL DEFAULT 0,
    audit1 DECIMAL(6,2) NOT NULL DEFAULT 0,
    safety_audit DECIMAL(6,2) NOT NULL DEFAULT 0,
    grand_total DECIMAL(6,2) NOT NULL DEFAULT 0,
    regular_days INT NOT NULL DEFAULT 0,
    tour_days INT NOT NULL DEFAULT 0,
    ot_hours DECIMAL(8,2) NOT NULL DEFAULT 0,
    tour_ot_hours DECIMAL(8,2) NOT NULL DEFAULT 0,
    total_worked_days INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

// Daily Attendance
export const GET_DAILY_ATTENDANCES = `
  SELECT 
    da.id,
    da.employee_id,
    e.name as employee_name,
    da.date,
    da.status,
    da.shift_type,
    da.scheduled_in,
    da.scheduled_out,
    da.actual_in,
    da.actual_out,
    da.ot_hours,
    da.tour_ot_hours,
    da.created_at,
    da.updated_at
  FROM daily_attendance da
  LEFT JOIN employees e ON da.employee_id = e.id
  ORDER BY da.date DESC, da.created_at DESC
`;

export function GET_DAILY_ATTENDANCES_WITH_FILTERS(filters?: { date?: string; month_year?: string }) {
  let base = `
  SELECT 
    da.id,
    da.employee_id,
    e.name as employee_name,
    da.date,
    da.status,
    da.shift_type,
    da.scheduled_in,
    da.scheduled_out,
    da.actual_in,
    da.actual_out,
    da.ot_hours,
    da.tour_ot_hours,
    da.created_at,
    da.updated_at
  FROM daily_attendance da
  LEFT JOIN employees e ON da.employee_id = e.id
  WHERE 1=1`;
  const params: any[] = [];
  if (filters?.date) { base += ` AND da.date = ?`; params.push(filters.date); }
  if (filters?.month_year) {
    base += ` AND DATE_FORMAT(da.date, '%Y-%m') = ?`;
    params.push(filters.month_year);
  }
  base += ` ORDER BY da.date DESC, da.created_at DESC`;
  return { sql: base, params };
}

export const GET_DAILY_ATTENDANCE_BY_ID = `
  SELECT 
    da.id,
    da.employee_id,
    e.name as employee_name,
    da.date,
    da.status,
    da.shift_type,
    da.scheduled_in,
    da.scheduled_out,
    da.actual_in,
    da.actual_out,
    da.ot_hours,
    da.tour_ot_hours,
    da.created_at,
    da.updated_at
  FROM daily_attendance da
  LEFT JOIN employees e ON da.employee_id = e.id
  WHERE da.id = ?
`;

export const CREATE_DAILY_ATTENDANCE = `
  INSERT INTO daily_attendance (
    id, employee_id, date, status, shift_type, 
    scheduled_in, scheduled_out, actual_in, actual_out,
    ot_hours, tour_ot_hours
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const UPDATE_DAILY_ATTENDANCE = `
  UPDATE daily_attendance SET
    employee_id = ?,
    date = ?,
    status = ?,
    shift_type = ?,
    scheduled_in = ?,
    scheduled_out = ?,
    actual_in = ?,
    actual_out = ?,
    ot_hours = ?,
    tour_ot_hours = ?
  WHERE id = ?
`;

export const UPDATE_DAILY_ATTENDANCE_BY_EMP_AND_DATE = `
  UPDATE daily_attendance SET
    status = ?,
    shift_type = ?,
    scheduled_in = ?,
    scheduled_out = ?,
    actual_in = ?,
    actual_out = ?,
    ot_hours = ?,
    tour_ot_hours = ?
  WHERE employee_id = ? AND date = ?
`;

export const DELETE_DAILY_ATTENDANCE = `
  DELETE FROM daily_attendance WHERE id = ?
`;

// Monthly Attendance
export const GET_MONTHLY_ATTENDANCES = `
  SELECT 
    ma.id,
    ma.employee_id,
    e.name as employee_name,
    ma.month_year,
    ma.total_days,
    ma.present_days,
    ma.present_percentage,
    ma.score,
    ma.late_marks,
    ma.late_marks_score,
    ma.leaves,
    ma.leaves_score,
    ma.absenteeism,
    ma.total_score,
    ma.audit1,
    ma.safety_audit,
    ma.grand_total,
    ma.regular_days,
    ma.tour_days,
    ma.ot_hours,
    ma.tour_ot_hours,
    ma.total_worked_days,
    ma.created_at,
    ma.updated_at
  FROM monthly_attendance ma
  LEFT JOIN employees e ON ma.employee_id = e.id
  ORDER BY ma.month_year DESC, ma.created_at DESC
`;

export function GET_MONTHLY_ATTENDANCES_WITH_FILTERS(filters?: { month_year?: string }) {
  let base = `
  SELECT 
    ma.id,
    ma.employee_id,
    e.name as employee_name,
    ma.month_year,
    ma.total_days,
    ma.present_days,
    ma.present_percentage,
    ma.score,
    ma.late_marks,
    ma.late_marks_score,
    ma.leaves,
    ma.leaves_score,
    ma.absenteeism,
    ma.total_score,
    ma.audit1,
    ma.safety_audit,
    ma.grand_total,
    ma.regular_days,
    ma.tour_days,
    ma.ot_hours,
    ma.tour_ot_hours,
    ma.total_worked_days,
    ma.created_at,
    ma.updated_at
  FROM monthly_attendance ma
  LEFT JOIN employees e ON ma.employee_id = e.id
  WHERE 1=1`;
  const params: any[] = [];
  if (filters?.month_year) {
    base += ` AND (ma.month_year = ? OR DATE_FORMAT(ma.created_at, '%Y-%m') = ?)`;
    params.push(filters.month_year, filters.month_year);
  }
  base += ` ORDER BY ma.month_year DESC, ma.created_at DESC`;
  return { sql: base, params };
}

export const GET_MONTHLY_ATTENDANCE_BY_ID = `
  SELECT 
    ma.id,
    ma.employee_id,
    e.name as employee_name,
    ma.month_year,
    ma.total_days,
    ma.present_days,
    ma.present_percentage,
    ma.score,
    ma.late_marks,
    ma.late_marks_score,
    ma.leaves,
    ma.leaves_score,
    ma.absenteeism,
    ma.total_score,
    ma.audit1,
    ma.safety_audit,
    ma.grand_total,
    ma.regular_days,
    ma.tour_days,
    ma.ot_hours,
    ma.tour_ot_hours,
    ma.total_worked_days,
    ma.created_at,
    ma.updated_at
  FROM monthly_attendance ma
  LEFT JOIN employees e ON ma.employee_id = e.id
  WHERE ma.id = ?
`;

export const CREATE_MONTHLY_ATTENDANCE = `
  INSERT INTO monthly_attendance (
    id, employee_id, month_year, total_days, present_days, present_percentage,
    score, late_marks, late_marks_score, leaves, leaves_score, absenteeism,
    total_score, audit1, safety_audit, grand_total,
    regular_days, tour_days, ot_hours, tour_ot_hours, total_worked_days
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const UPDATE_MONTHLY_ATTENDANCE = `
  UPDATE monthly_attendance SET
    employee_id = ?,
    month_year = ?,
    total_days = ?,
    present_days = ?,
    present_percentage = ?,
    score = ?,
    late_marks = ?,
    late_marks_score = ?,
    leaves = ?,
    leaves_score = ?,
    absenteeism = ?,
    total_score = ?,
    audit1 = ?,
    safety_audit = ?,
    grand_total = ?,
    regular_days = ?,
    tour_days = ?,
    ot_hours = ?,
    tour_ot_hours = ?,
    total_worked_days = ?
  WHERE id = ?
`;

export const DELETE_MONTHLY_ATTENDANCE = `
  DELETE FROM monthly_attendance WHERE id = ?
`;

