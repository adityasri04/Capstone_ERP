import { getNotFound } from "../../utils/httpErrors";
import { getSuccess } from "../../utils/httpResponses";
import {
  fetch_daily_attendances,
  fetch_daily_attendance,
  create_daily_attendance as createDailyAttendance,
  update_daily_attendance as updateDailyAttendance,
  delete_daily_attendance as deleteDailyAttendance,
  fetch_monthly_attendances,
  fetch_monthly_attendance,
  create_monthly_attendance as createMonthlyAttendance,
  update_monthly_attendance as updateMonthlyAttendance,
  delete_monthly_attendance as deleteMonthlyAttendance,
  initializeAttendanceModule,
} from "./services";

// Ensure tables exist on module load
initializeAttendanceModule().catch((e) => {
  // eslint-disable-next-line no-console
  console.error("Failed to initialize attendance module:", e);
});

// Daily Attendance Handlers
export async function get_daily_attendances_handler(req: any, res: any, next: any) {
  try {
    const { date, month_year } = req.query || {};
    const attendances = await fetch_daily_attendances({ date, month_year });
    res.json(getSuccess(attendances));
  } catch (err) {
    next(err);
  }
}

export async function get_daily_attendance_by_id_handler(req: any, res: any, next: any) {
  try {
    const attendance = await fetch_daily_attendance(req.params.id);
    if (!attendance) {
      return next(getNotFound("Daily attendance not found"));
    }
    res.json(getSuccess(attendance));
  } catch (err) {
    next(err);
  }
}

export async function create_daily_attendance_handler(req: any, res: any, next: any) {
  try {
    const result = await createDailyAttendance(req.body);
    res.json(getSuccess({ id: result.id }, "Daily attendance created successfully"));
  } catch (err) {
    next(err);
  }
}

export async function update_daily_attendance_handler(req: any, res: any, next: any) {
  try {
    await updateDailyAttendance(req.params.id, req.body);
    res.json(getSuccess("Daily attendance updated successfully"));
  } catch (err) {
    next(err);
  }
}

export async function delete_daily_attendance_handler(req: any, res: any, next: any) {
  try {
    await deleteDailyAttendance(req.params.id);
    res.json(getSuccess("Daily attendance deleted successfully"));
  } catch (err) {
    next(err);
  }
}

// Monthly Attendance Handlers
export async function get_monthly_attendances_handler(req: any, res: any, next: any) {
  try {
    const { month_year } = req.query || {};
    const attendances = await fetch_monthly_attendances({ month_year });
    res.json(getSuccess(attendances));
  } catch (err) {
    next(err);
  }
}

export async function get_monthly_attendance_by_id_handler(req: any, res: any, next: any) {
  try {
    const attendance = await fetch_monthly_attendance(req.params.id);
    if (!attendance) {
      return next(getNotFound("Monthly attendance not found"));
    }
    res.json(getSuccess(attendance));
  } catch (err) {
    next(err);
  }
}

export async function create_monthly_attendance_handler(req: any, res: any, next: any) {
  try {
    const data = req.body;
    const mappedData = {
      employee_id: data.employee || data.employeeId || data.employee_id,
      month_year: data.monthYear || data.month_year || "",
      total_days: data.totalDays || data.total_days || 0,
      present_days: data.presentDays || data.present_days || 0,
      present_percentage: data.presentPercentage || data.present_percentage || 0,
      score: data.score || 0,
      late_marks: data.lateMarks || data.late_marks || 0,
      late_marks_score: data.lateMarksScore || data.late_marks_score || 0,
      leaves: data.leaves || 0,
      leaves_score: data.leavesScore || data.leaves_score || 0,
      absenteeism: data.absenteeism || 0,
      total_score: data.totalScore || data.total_score || 0,
      audit1: data.audit1 || 0,
      safety_audit: data.safetyAudit || data.safety_audit || 0,
      grand_total: data.grandTotal || data.grand_total || 0,
      regular_days: data.regularDays || data.regular_days || 0,
      tour_days: data.tourDays || data.tour_days || 0,
      ot_hours: data.otHours || data.ot_hours || 0,
      tour_ot_hours: data.tourOtHours || data.tour_ot_hours || 0,
      total_worked_days: data.totalWorkedDays || data.total_worked_days || 0,
    };
    // Default month_year to current YYYY-MM if not provided
    if (!mappedData.month_year) {
      mappedData.month_year = new Date().toISOString().slice(0,7);
    }
    const result = await createMonthlyAttendance(mappedData);
    res.json(getSuccess({ id: result.id }, "Monthly attendance created successfully"));
  } catch (err) {
    next(err);
  }
}

export async function update_monthly_attendance_handler(req: any, res: any, next: any) {
  try {
    const data = req.body;
    console.log("Received data in handler:", data);
    console.log("presentPercentage from request:", data.presentPercentage);
    
    const mappedData = {
      employee_id: data.employee || data.employeeId || data.employee_id,
      month_year: data.monthYear || data.month_year || "",
      total_days: data.totalDays || data.total_days || 0,
      present_days: data.presentDays || data.present_days || 0,
      present_percentage: data.presentPercentage || data.present_percentage || 0,
      score: data.score || 0,
      late_marks: data.lateMarks || data.late_marks || 0,
      late_marks_score: data.lateMarksScore || data.late_marks_score || 0,
      leaves: data.leaves || 0,
      leaves_score: data.leavesScore || data.leaves_score || 0,
      absenteeism: data.absenteeism || 0,
      total_score: data.totalScore || data.total_score || 0,
      audit1: data.audit1 || 0,
      safety_audit: data.safetyAudit || data.safety_audit || 0,
      grand_total: data.grandTotal || data.grand_total || 0,
      regular_days: data.regularDays || data.regular_days || 0,
      tour_days: data.tourDays || data.tour_days || 0,
      ot_hours: data.otHours || data.ot_hours || 0,
      tour_ot_hours: data.tourOtHours || data.tour_ot_hours || 0,
      total_worked_days: data.totalWorkedDays || data.total_worked_days || 0,
    };
    
    console.log("Mapped data:", mappedData);
    console.log("present_percentage to be saved:", mappedData.present_percentage);
    // If month_year omitted, preserve existing value
    if (!mappedData.month_year) {
      const existing = await fetch_monthly_attendance(req.params.id);
      if (existing?.month_year) {
        mappedData.month_year = existing.month_year;
      } else {
        mappedData.month_year = new Date().toISOString().slice(0,7);
      }
    }
    await updateMonthlyAttendance(req.params.id, mappedData);
    res.json(getSuccess("Monthly attendance updated successfully"));
  } catch (err) {
    next(err);
  }
}

export async function delete_monthly_attendance_handler(req: any, res: any, next: any) {
  try {
    await deleteMonthlyAttendance(req.params.id);
    res.json(getSuccess("Monthly attendance deleted successfully"));
  } catch (err) {
    next(err);
  }
}

