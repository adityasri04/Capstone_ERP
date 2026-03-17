export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export type LeaveType =
  | 'preapproved_2days'
  | 'preapproved_1day'
  | 'same_day_8hrs'
  | 'same_day_4hrs'
  | 'same_day_2hrs'
  | 'next_day';

export interface Leave {
  id: string;
  employee_name: string;
  leave_type: LeaveType;
  start_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM:SS
  end_date: string; // YYYY-MM-DD
  end_time: string; // HH:MM:SS
  leaves_required: number;
  leaves_taken: number;
  reason: string;
  approved_by: string;
  application_received_by: string | null;
  status: LeaveStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CreateLeaveRequest {
  employee_name: string;
  leave_type: LeaveType;
  start_date: string;
  start_time: string;
  end_date: string;
  end_time: string;
  leaves_required: number;
  leaves_taken: number;
  reason: string;
  approved_by: string;
  application_received_by?: string | null;
  status?: LeaveStatus;
}

export interface UpdateLeaveRequest {
  employee_name?: string;
  leave_type?: LeaveType;
  start_date?: string;
  start_time?: string;
  end_date?: string;
  end_time?: string;
  leaves_required?: number;
  leaves_taken?: number;
  reason?: string;
  approved_by?: string;
  application_received_by?: string | null;
}

export interface UpdateLeaveStatusRequest {
  status: LeaveStatus;
}


