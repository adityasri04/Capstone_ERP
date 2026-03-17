import { Request, Response, NextFunction } from 'express';
import * as service from './service';
import {
  CreateLeavePolicyConfigRequest,
  UpdateLeavePolicyConfigRequest,
  CreateYearlyWorkingDaysRequest,
  UpdateYearlyWorkingDaysRequest,
} from '../../types/leave_policy';
import { getSuccess, getCreated } from '../../utils/httpResponses';
import { getNotFound } from '../../utils/httpErrors';

// Policy Configuration Handlers
export async function getLeavePolicyConfigs(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await service.getLeavePolicyConfigs();
    res.json(getSuccess(data));
  } catch (err) {
    next(err);
  }
}

export async function getLeavePolicyConfigByType(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { employee_type } = req.params;
    if (employee_type !== 'employee' && employee_type !== 'labour') {
      return res.status(400).json({ error: 'Invalid employee type' });
    }
    const data = await service.getLeavePolicyConfigByType(employee_type);
    if (!data) {
      return res.status(404).json(getNotFound('Leave policy config not found'));
    }
    res.json(getSuccess(data));
  } catch (err) {
    next(err);
  }
}

export async function getLeavePolicyConfigById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;
    const data = await service.getLeavePolicyConfigById(id);
    if (!data) {
      return res.status(404).json(getNotFound('Leave policy config not found'));
    }
    res.json(getSuccess(data));
  } catch (err) {
    next(err);
  }
}

export async function createLeavePolicyConfig(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = req.body as CreateLeavePolicyConfigRequest;
    const created = await service.createLeavePolicyConfig(data);
    res.status(201).json(getCreated(created));
  } catch (err) {
    next(err);
  }
}

export async function updateLeavePolicyConfig(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;
    const data = req.body as UpdateLeavePolicyConfigRequest;
    const updated = await service.updateLeavePolicyConfig(id, data);
    if (!updated) {
      return res.status(404).json(getNotFound('Leave policy config not found'));
    }
    res.json(getSuccess(updated));
  } catch (err) {
    next(err);
  }
}

export async function deleteLeavePolicyConfig(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;
    await service.deleteLeavePolicyConfig(id);
    res.json(getSuccess({ message: 'Leave policy config deleted successfully' }));
  } catch (err) {
    next(err);
  }
}

// Yearly Working Days Handlers
export async function getYearlyWorkingDays(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await service.getYearlyWorkingDays();
    res.json(getSuccess(data));
  } catch (err) {
    next(err);
  }
}

export async function getYearlyWorkingDaysByYear(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const year = parseInt(req.params.year);
    if (isNaN(year)) {
      return res.status(400).json({ error: 'Invalid year' });
    }
    const data = await service.getYearlyWorkingDaysByYear(year);
    if (!data) {
      return res.status(404).json(getNotFound('Yearly working days not found'));
    }
    res.json(getSuccess(data));
  } catch (err) {
    next(err);
  }
}

export async function createOrUpdateYearlyWorkingDays(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = req.body as CreateYearlyWorkingDaysRequest;
    if (!data.year || !data.total_working_days) {
      return res.status(400).json({ error: 'Year and total_working_days are required' });
    }
    const created = await service.createOrUpdateYearlyWorkingDays(data);
    res.status(201).json(getCreated(created));
  } catch (err) {
    next(err);
  }
}

export async function updateYearlyWorkingDays(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;
    const data = req.body as UpdateYearlyWorkingDaysRequest;
    const updated = await service.updateYearlyWorkingDays(id, data);
    if (!updated) {
      return res.status(404).json(getNotFound('Yearly working days not found'));
    }
    res.json(getSuccess(updated));
  } catch (err) {
    next(err);
  }
}

// Employee Leave Balance Handlers
export async function getEmployeeLeaveBalances(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { employee_id, year } = req.query;
    const filters: any = {};
    if (employee_id) filters.employee_id = employee_id as string;
    if (year) filters.year = parseInt(year as string);
    const data = await service.getEmployeeLeaveBalances(filters);
    res.json(getSuccess(data));
  } catch (err) {
    next(err);
  }
}

export async function getEmployeeLeaveBalanceById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;
    const data = await service.getEmployeeLeaveBalanceById(id);
    if (!data) {
      return res.status(404).json(getNotFound('Employee leave balance not found'));
    }
    res.json(getSuccess(data));
  } catch (err) {
    next(err);
  }
}

// Labour Leave Balance Handlers
export async function getLabourLeaveBalances(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { employee_id, year } = req.query;
    const filters: any = {};
    if (employee_id) filters.employee_id = employee_id as string;
    if (year) filters.year = parseInt(year as string);
    const data = await service.getLabourLeaveBalances(filters);
    res.json(getSuccess(data));
  } catch (err) {
    next(err);
  }
}

export async function getLabourLeaveBalanceById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;
    const data = await service.getLabourLeaveBalanceById(id);
    if (!data) {
      return res.status(404).json(getNotFound('Labour leave balance not found'));
    }
    res.json(getSuccess(data));
  } catch (err) {
    next(err);
  }
}

// Leave Deduction Log Handlers
export async function getLeaveDeductionLogs(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { employee_id, year, month, employee_type } = req.query;
    const filters: any = {};
    if (employee_id) filters.employee_id = employee_id as string;
    if (year) filters.year = parseInt(year as string);
    if (month) filters.month = parseInt(month as string);
    if (employee_type) filters.employee_type = employee_type as string;
    const data = await service.getLeaveDeductionLogs(filters);
    res.json(getSuccess(data));
  } catch (err) {
    next(err);
  }
}

// Auto-calculation endpoint - calculates deductions based on monthly attendance
export async function calculateLateMarkDeductions(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { year, month } = req.body;
    if (!year || !month) {
      return res.status(400).json({ error: 'Year and month are required' });
    }

    // Import attendance service to get monthly attendance data
    const attendanceService = await import('../attendance/services');
    const monthlyAttendances = await attendanceService.fetch_monthly_attendances({
      month_year: `${year}-${String(month).padStart(2, '0')}`,
    });

    const results: any[] = [];

    for (const attendance of monthlyAttendances) {
      if (attendance.late_marks && attendance.late_marks > 0) {
        // Get employee designation to determine type
        const employeeId = attendance.employee_id || attendance.employeeId;
        const employeeName = attendance.employee_name || attendance.employeeName;
        
        if (!employeeId) {
          results.push({
            employee_name: employeeName,
            late_marks: attendance.late_marks,
            processed: false,
            error: 'Employee ID not found',
          });
          continue;
        }

        // Query database to get employee designation
        const db = (await import('../../utils/db')).default;
        const [empRows] = await db.query(
          'SELECT designation FROM employees WHERE id = ?',
          [employeeId]
        ) as [any[], any];
        
        const designation = empRows && empRows.length > 0 ? empRows[0].designation : '';
        const isLabour = (designation || '').toLowerCase() === 'labour';
        const employeeType = isLabour ? 'labour' : 'employee';

        try {
          await service.calculateAndApplyLateMarkDeductions(
            employeeId,
            employeeName,
            employeeType,
            year,
            month,
            attendance.late_marks || 0
          );
          results.push({
            employee_id: employeeId,
            employee_name: employeeName,
            late_marks: attendance.late_marks,
            processed: true,
          });
        } catch (error: any) {
          results.push({
            employee_id: employeeId,
            employee_name: employeeName,
            late_marks: attendance.late_marks,
            processed: false,
            error: error.message,
          });
        }
      }
    }

    res.json(getSuccess({
      message: 'Late mark deductions calculated',
      results,
    }));
  } catch (err) {
    next(err);
  }
}

