import { v4 as uuidv4 } from 'uuid';
import db from '../../utils/db';
import { leaveQueries } from './sql';
import { Leave, CreateLeaveRequest, UpdateLeaveRequest, UpdateLeaveStatusRequest } from '../../types/leave';

export async function initializeLeaveModule() {
  await db.query(leaveQueries.ensureTable);
}

export async function createLeaveService(data: CreateLeaveRequest): Promise<Leave> {
  const id = uuidv4();
  const status = data.status ?? 'Pending';
  const params = [
    id,
    data.employee_name,
    data.leave_type,
    data.start_date,
    data.start_time,
    data.end_date,
    data.end_time,
    data.leaves_required,
    data.leaves_taken,
    data.reason,
    data.approved_by,
    data.application_received_by ?? null,
    status,
  ];
  await db.query(leaveQueries.create, params);
  const created = await getLeaveByIdService(id);
  return created as Leave;
}

export async function listLeavesService(filters?: { status?: string; employeeName?: string; from?: string; to?: string }): Promise<Leave[]> {
  const { sql, params } = leaveQueries.list(filters);
  const rows = await db.query(sql, params) as any;
  return rows[0] as Leave[];
}

export async function getLeaveByIdService(id: string): Promise<Leave | null> {
  const rows = await db.query(leaveQueries.getById, [id]) as any;
  const list = rows[0] as Leave[];
  return list[0] ?? null;
}

export async function updateLeaveService(id: string, data: UpdateLeaveRequest): Promise<Leave | null> {
  const existing = await getLeaveByIdService(id);
  if (!existing) return null;

  const updated = {
    employee_name: data.employee_name ?? existing.employee_name,
    leave_type: data.leave_type ?? existing.leave_type,
    start_date: data.start_date ?? existing.start_date,
    start_time: data.start_time ?? existing.start_time,
    end_date: data.end_date ?? existing.end_date,
    end_time: data.end_time ?? existing.end_time,
    leaves_required: data.leaves_required ?? existing.leaves_required,
    leaves_taken: data.leaves_taken ?? existing.leaves_taken,
    reason: data.reason ?? existing.reason,
    approved_by: data.approved_by ?? existing.approved_by,
    application_received_by: data.application_received_by ?? existing.application_received_by,
  };

  await db.query(leaveQueries.update, [
    updated.employee_name,
    updated.leave_type,
    updated.start_date,
    updated.start_time,
    updated.end_date,
    updated.end_time,
    updated.leaves_required,
    updated.leaves_taken,
    updated.reason,
    updated.approved_by,
    updated.application_received_by,
    id,
  ]);

  return await getLeaveByIdService(id);
}

export async function updateLeaveStatusService(id: string, data: UpdateLeaveStatusRequest): Promise<Leave | null> {
  const existing = await getLeaveByIdService(id);
  if (!existing) return null;
  
  const wasApproved = existing.status === 'Approved';
  const isApproving = data.status === 'Approved';
  
  await db.query(leaveQueries.setStatus, [data.status, id]);
  const updated = await getLeaveByIdService(id);
  
  // Update leave balance when leave is approved
  if (!wasApproved && isApproving && updated) {
    try {
      const leavePolicyService = await import('../leave_policy/service');
      // Get employee designation to determine type
      const [empRows] = await db.query(
        'SELECT id, designation, name FROM employees WHERE name = ? LIMIT 1',
        [updated.employee_name]
      ) as [any[], any];
      
      if (empRows && empRows.length > 0) {
        const employee = empRows[0];
        const isLabour = (employee.designation || '').toLowerCase() === 'labour';
        const employeeType = isLabour ? 'labour' : 'employee';
        const startDate = new Date(updated.start_date);
        const endDate = new Date(updated.end_date);
        const year = startDate.getFullYear();
        
        // Calculate total days between start and end date (inclusive)
        const timeDiff = endDate.getTime() - startDate.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) + 1;
        
        await leavePolicyService.updateLeaveBalanceOnLeaveTaken(
          employee.id,
          employee.name,
          employeeType,
          year,
          daysDiff
        );
      }
    } catch (error) {
      // Log error but don't fail the status update
      console.error('Error updating leave balance:', error);
    }
  }
  
  return updated;
}

export async function deleteLeaveService(id: string): Promise<boolean> {
  await db.query(leaveQueries.remove, [id]);
  return true;
}


