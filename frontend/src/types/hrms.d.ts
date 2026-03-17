export interface Employee {
  // Basic Information
  id: string;
  name: string;
  gender: string;
  dob: string; // ISO format e.g. "1998-05-20"
  contact_no: string;
  email: string;
  address: string;

  // Employment Details
  designation: string;
  department: string;
  work_location: string;
  join_date: string;

  // Government / ID Info
  aadhar_no: string;
  pan_no: string;
  pf_uan: string;

  // Banking Details
  bank_name: string;
  bank_ifsc: string;
  bank_acc_no: string;

  // Related data
  documents?: Array<{
    id: string;
    employee_id: string;
    doc_type: string;
    file_path: string;
  }>;
  
  employment_history?: Array<{
    id: string;
    employee_id: string;
    company_name: string;
    job_title: string;
    start_date: string;
    end_date: string;
    last_ctc: string;
    responsibilities: string;
    reason_for_leaving: string;
  }>;
}

export interface Performance {
  // Basic Information
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  comments: string;
  
}

export interface DailyAttendance {
    id: string;
    employee?: string;
    employee_id?: string;
    employee_name?: string;
    date: string;
    status: string;
    shiftType?: string;
    shift_type?: string;
    shiftTime?: string;
    scheduledIn?: string;
    scheduled_in?: string;
    scheduledInTime?: string;
    scheduledOut?: string;
    scheduled_out?: string;
    scheduledOutTime?: string;
    actualIn?: string;
    actual_in?: string;
    actualInTime?: string;
    actualOut?: string;
    actual_out?: string;
    actualOutTime?: string;
    otHours?: number;
    ot_hours?: number;
    tourOtHours?: number;
    tour_ot_hours?: number;
    created_at?: string;
    updated_at?: string;
}

export interface MonthlyAttendance {
    id : string;
    employee : string;
    month : string;
    totalDays : string;
    presentDays : string;
    percentage : string;
    score : string;
    lateMarks : string;
    lateMarkScore : string;
    leaves : string;
    leaveScore : string;
    absentism : string;

}

export interface Leave {
    noOfDays: ReactNode;
    status: string;
    id : string;
    employee : string;
    days : string;
    startDate : string;
    endDate : string;
    reason : string;
    approvedBy : string;
    applicationReceivedBy : string;
    
}

export interface LeaveApproval {
    noOfDays: ReactNode;
    id : string;
    employee : string;
    days : string;
    startDate : string;
    endDate : string;
    reason : string;
    // approvedBy : string;
    applicationReceivedBy : string;
    status : "Approved" | "Pending" | "Rejected";
}

