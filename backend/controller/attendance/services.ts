import db from "../../utils/db";
import { v4 as uuidv4 } from "uuid";
import {
  GET_DAILY_ATTENDANCES,
  GET_DAILY_ATTENDANCE_BY_ID,
  CREATE_DAILY_ATTENDANCE,
  UPDATE_DAILY_ATTENDANCE,
  UPDATE_DAILY_ATTENDANCE_BY_EMP_AND_DATE,
  DELETE_DAILY_ATTENDANCE,
  GET_MONTHLY_ATTENDANCES,
  GET_MONTHLY_ATTENDANCE_BY_ID,
  CREATE_MONTHLY_ATTENDANCE,
  UPDATE_MONTHLY_ATTENDANCE,
  DELETE_MONTHLY_ATTENDANCE,
  ENSURE_DAILY_ATTENDANCE_TABLE,
  ENSURE_MONTHLY_ATTENDANCE_TABLE,
  GET_DAILY_ATTENDANCES_WITH_FILTERS,
  GET_MONTHLY_ATTENDANCES_WITH_FILTERS,
} from "./sql";

// Helper function to extract date part from ISO string
const extractDate = (dateValue: any) => {
  if (!dateValue) return null;
  if (typeof dateValue === "string" && dateValue.includes("T")) {
    return dateValue.split("T")[0];
  }
  return dateValue;
};

const normalizeTimeForDb = (value: any) => {
  if (value === null || value === undefined) return null;
  const raw = String(value).trim();
  if (!raw) return null;

  if (raw.includes("T")) {
    const [, timePart] = raw.split("T");
    if (timePart) return normalizeTimeForDb(timePart);
  }

  if (/^\d{1,2}:\d{2}:\d{2}$/.test(raw)) {
    const [hh, mm, ss] = raw.split(":");
    const hours = Number(hh);
    const minutes = Number(mm);
    const seconds = Number(ss);
    if (!Number.isNaN(hours) && !Number.isNaN(minutes) && !Number.isNaN(seconds)) {
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }
  }

  if (/^\d{1,2}:\d{2}$/.test(raw)) {
    const [hh, mm] = raw.split(":");
    const hours = Number(hh);
    const minutes = Number(mm);
    if (!Number.isNaN(hours) && !Number.isNaN(minutes)) {
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`;
    }
  }

  if (/^\d+$/.test(raw)) {
    const totalMinutes = Number(raw);
    if (!Number.isNaN(totalMinutes)) {
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`;
    }
  }

  return raw;
};

export async function initializeAttendanceModule() {
  // Ensure tables exist
  await db.query(ENSURE_DAILY_ATTENDANCE_TABLE);
  await db.query(ENSURE_MONTHLY_ATTENDANCE_TABLE);
  // Drop legacy unique constraint if it exists to allow multiple entries per employee per date
  try {
    await db.query("ALTER TABLE daily_attendance DROP INDEX unique_employee_date");
  } catch (e) {
    // ignore if index doesn't exist
  }
  
  // Add new columns to daily_attendance if they don't exist
  try {
    await db.query("ALTER TABLE daily_attendance ADD COLUMN ot_hours DECIMAL(6,2) NULL DEFAULT 0");
  } catch (e: any) {
    // ignore if column already exists
    if (!e.message?.includes("Duplicate column name")) throw e;
  }
  try {
    await db.query("ALTER TABLE daily_attendance ADD COLUMN tour_ot_hours DECIMAL(6,2) NULL DEFAULT 0");
  } catch (e: any) {
    if (!e.message?.includes("Duplicate column name")) throw e;
  }
  
  // Add new columns to monthly_attendance if they don't exist
  try {
    await db.query("ALTER TABLE monthly_attendance ADD COLUMN regular_days INT NOT NULL DEFAULT 0");
  } catch (e: any) {
    if (!e.message?.includes("Duplicate column name")) throw e;
  }
  try {
    await db.query("ALTER TABLE monthly_attendance ADD COLUMN tour_days INT NOT NULL DEFAULT 0");
  } catch (e: any) {
    if (!e.message?.includes("Duplicate column name")) throw e;
  }
  try {
    await db.query("ALTER TABLE monthly_attendance ADD COLUMN ot_hours DECIMAL(8,2) NOT NULL DEFAULT 0");
  } catch (e: any) {
    if (!e.message?.includes("Duplicate column name")) throw e;
  }
  try {
    await db.query("ALTER TABLE monthly_attendance ADD COLUMN tour_ot_hours DECIMAL(8,2) NOT NULL DEFAULT 0");
  } catch (e: any) {
    if (!e.message?.includes("Duplicate column name")) throw e;
  }
  try {
    await db.query("ALTER TABLE monthly_attendance ADD COLUMN total_worked_days INT NOT NULL DEFAULT 0");
  } catch (e: any) {
    if (!e.message?.includes("Duplicate column name")) throw e;
  }
}

// ==================== DAILY ATTENDANCE ====================

export async function fetch_daily_attendances(filters?: { date?: string; month_year?: string }) {
  if (filters && (filters.date || filters.month_year)) {
    const built = GET_DAILY_ATTENDANCES_WITH_FILTERS({ date: filters.date, month_year: filters.month_year });
    const attendances = ((await db.query(built.sql, built.params)) as any)[0];
    return attendances;
  }
  const attendances = ((await db.query(GET_DAILY_ATTENDANCES)) as any)[0];
  return attendances;
}

export async function fetch_daily_attendance(id: string) {
  const result = ((await db.query(GET_DAILY_ATTENDANCE_BY_ID, [id])) as any)[0];
  if (result.length === 0) {
    return null;
  }
  return result[0];
}

export async function create_daily_attendance(attendanceData: any) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const attendanceId = uuidv4();
    
    // Parse OT hours values
    const otHours = attendanceData.otHours || attendanceData.ot_hours;
    const tourOtHours = attendanceData.tourOtHours || attendanceData.tour_ot_hours;
    
    await conn.query(CREATE_DAILY_ATTENDANCE, [
      attendanceId,
      attendanceData.employee_id || attendanceData.employeeId || attendanceData.employee,
      extractDate(attendanceData.date),
      attendanceData.status,
      attendanceData.shiftType || attendanceData.shift_type || "General",
      normalizeTimeForDb(attendanceData.scheduledIn || attendanceData.scheduled_in),
      normalizeTimeForDb(attendanceData.scheduledOut || attendanceData.scheduled_out),
      normalizeTimeForDb(attendanceData.actualIn || attendanceData.actual_in),
      normalizeTimeForDb(attendanceData.actualOut || attendanceData.actual_out),
      otHours ? parseFloat(otHours) : 0,
      tourOtHours ? parseFloat(tourOtHours) : 0,
    ]);

    await conn.commit();
    return { id: attendanceId };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function update_daily_attendance(id: string, attendanceData: any) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Parse OT hours values
    const otHours = attendanceData.otHours || attendanceData.ot_hours;
    const tourOtHours = attendanceData.tourOtHours || attendanceData.tour_ot_hours;

    await conn.query(UPDATE_DAILY_ATTENDANCE, [
      attendanceData.employee_id || attendanceData.employeeId || attendanceData.employee,
      extractDate(attendanceData.date),
      attendanceData.status,
      attendanceData.shiftType || attendanceData.shift_type || "General",
      normalizeTimeForDb(attendanceData.scheduledIn || attendanceData.scheduled_in),
      normalizeTimeForDb(attendanceData.scheduledOut || attendanceData.scheduled_out),
      normalizeTimeForDb(attendanceData.actualIn || attendanceData.actual_in),
      normalizeTimeForDb(attendanceData.actualOut || attendanceData.actual_out),
      otHours ? parseFloat(otHours) : 0,
      tourOtHours ? parseFloat(tourOtHours) : 0,
      id,
    ]);

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function delete_daily_attendance(id: string) {
  await db.query(DELETE_DAILY_ATTENDANCE, [id]);
}

// ==================== MONTHLY ATTENDANCE ====================

export async function fetch_monthly_attendances(filters?: { month_year?: string }) {
  if (filters && filters.month_year) {
    const built = GET_MONTHLY_ATTENDANCES_WITH_FILTERS({ month_year: filters.month_year });
    const rows = ((await db.query(built.sql, built.params)) as any)[0];
    return rows;
  }
  const attendances = ((await db.query(GET_MONTHLY_ATTENDANCES)) as any)[0];
  return attendances;
}

export async function fetch_monthly_attendance(id: string) {
  const result = ((await db.query(GET_MONTHLY_ATTENDANCE_BY_ID, [id])) as any)[0];
  if (result.length === 0) {
    return null;
  }
  return result[0];
}

export async function create_monthly_attendance(attendanceData: any) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const attendanceId = uuidv4();
    
    await conn.query(CREATE_MONTHLY_ATTENDANCE, [
      attendanceId,
      attendanceData.employee_id,
      attendanceData.month_year || "",
      attendanceData.total_days || 0,
      attendanceData.present_days || 0,
      attendanceData.present_percentage || 0,
      attendanceData.score || 0,
      attendanceData.late_marks || 0,
      attendanceData.late_marks_score || 0,
      attendanceData.leaves || 0,
      attendanceData.leaves_score || 0,
      attendanceData.absenteeism || 0,
      attendanceData.total_score || 0,
      attendanceData.audit1 || 0,
      attendanceData.safety_audit || 0,
      attendanceData.grand_total || 0,
      attendanceData.regular_days || 0,
      attendanceData.tour_days || 0,
      attendanceData.ot_hours || 0,
      attendanceData.tour_ot_hours || 0,
      attendanceData.total_worked_days || 0,
    ]);

    await conn.commit();

    // Trigger leave deduction calculation if late marks exist
    if (attendanceData.late_marks && attendanceData.late_marks > 0) {
      try {
        const leavePolicyService = await import('../leave_policy/service');
        // Get employee designation to determine type
        const [empRows] = await db.query(
          'SELECT designation, name FROM employees WHERE id = ?',
          [attendanceData.employee_id]
        ) as [any[], any];
        
        if (empRows && empRows.length > 0) {
          const employee = empRows[0];
          const isLabour = (employee.designation || '').toLowerCase() === 'labour';
          const employeeType = isLabour ? 'labour' : 'employee';
          const [year, month] = (attendanceData.month_year || '').split('-');
          
          if (year && month) {
            await leavePolicyService.calculateAndApplyLateMarkDeductions(
              attendanceData.employee_id,
              employee.name || attendanceData.employee_name || '',
              employeeType,
              parseInt(year),
              parseInt(month),
              attendanceData.late_marks
            );
          }
        }
      } catch (error) {
        // Log error but don't fail the attendance creation
        console.error('Error calculating leave deductions:', error);
      }
    }

    return { id: attendanceId };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function update_monthly_attendance(id: string, attendanceData: any) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    console.log("Service updating with data:", attendanceData);
    console.log("present_percentage in service:", attendanceData.present_percentage);

    await conn.query(UPDATE_MONTHLY_ATTENDANCE, [
      attendanceData.employee_id,
      attendanceData.month_year || "",
      attendanceData.total_days || 0,
      attendanceData.present_days || 0,
      attendanceData.present_percentage || 0,
      attendanceData.score || 0,
      attendanceData.late_marks || 0,
      attendanceData.late_marks_score || 0,
      attendanceData.leaves || 0,
      attendanceData.leaves_score || 0,
      attendanceData.absenteeism || 0,
      attendanceData.total_score || 0,
      attendanceData.audit1 || 0,
      attendanceData.safety_audit || 0,
      attendanceData.grand_total || 0,
      attendanceData.regular_days || 0,
      attendanceData.tour_days || 0,
      attendanceData.ot_hours || 0,
      attendanceData.tour_ot_hours || 0,
      attendanceData.total_worked_days || 0,
      id,
    ]);

    console.log("Successfully updated monthly attendance");
    await conn.commit();

    // Trigger leave deduction calculation if late marks exist
    if (attendanceData.late_marks && attendanceData.late_marks > 0) {
      try {
        const leavePolicyService = await import('../leave_policy/service');
        // Get employee designation to determine type
        const [empRows] = await db.query(
          'SELECT designation, name FROM employees WHERE id = ?',
          [attendanceData.employee_id]
        ) as [any[], any];
        
        if (empRows && empRows.length > 0) {
          const employee = empRows[0];
          const isLabour = (employee.designation || '').toLowerCase() === 'labour';
          const employeeType = isLabour ? 'labour' : 'employee';
          const [year, month] = (attendanceData.month_year || '').split('-');
          
          if (year && month) {
            await leavePolicyService.calculateAndApplyLateMarkDeductions(
              attendanceData.employee_id,
              employee.name || attendanceData.employee_name || '',
              employeeType,
              parseInt(year),
              parseInt(month),
              attendanceData.late_marks
            );
          }
        }
      } catch (error) {
        // Log error but don't fail the attendance update
        console.error('Error calculating leave deductions:', error);
      }
    }
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function delete_monthly_attendance(id: string) {
  await db.query(DELETE_MONTHLY_ATTENDANCE, [id]);
}

