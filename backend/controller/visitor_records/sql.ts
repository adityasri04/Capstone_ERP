export const CREATE_VISITOR_RECORD = `
  INSERT INTO visitor_records (
    visitor_id, visitor_name, contact_no, purpose_of_visit,
    department_to_visit, authorized_by, gate_pass_no,
    entry_date, entry_time, exit_time, pass_issued, visitor_type,
    status, remarks, created_by, updated_by
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const GET_ALL_VISITOR_RECORDS = `
  SELECT 
    id, visitor_id, visitor_name, contact_no, purpose_of_visit,
    department_to_visit, authorized_by, gate_pass_no, entry_date,
    entry_time, exit_date, exit_time, pass_issued, visitor_type,
    status, remarks, created_at, updated_at, created_by, updated_by
  FROM visitor_records 
  ORDER BY entry_date DESC, entry_time DESC
`;

export const GET_VISITOR_RECORD_BY_ID = `
  SELECT 
    id, visitor_id, visitor_name, contact_no, purpose_of_visit,
    department_to_visit, authorized_by, gate_pass_no, entry_date,
    entry_time, exit_date, exit_time, pass_issued, visitor_type,
    status, remarks, created_at, updated_at, created_by, updated_by
  FROM visitor_records 
  WHERE id = ?
`;

export const GET_VISITOR_RECORD_BY_VISITOR_ID = `
  SELECT 
    id, visitor_id, visitor_name, contact_no, purpose_of_visit,
    department_to_visit, authorized_by, gate_pass_no, entry_date,
    entry_time, exit_date, exit_time, pass_issued, visitor_type,
    status, remarks, created_at, updated_at, created_by, updated_by
  FROM visitor_records 
  WHERE visitor_id = ?
`;

export const UPDATE_VISITOR_RECORD = `
  UPDATE visitor_records 
  SET 
    visitor_id = COALESCE(?, visitor_id),
    visitor_name = COALESCE(?, visitor_name),
    contact_no = COALESCE(?, contact_no),
    purpose_of_visit = COALESCE(?, purpose_of_visit),
    department_to_visit = COALESCE(?, department_to_visit),
    authorized_by = COALESCE(?, authorized_by),
    gate_pass_no = COALESCE(?, gate_pass_no),
    entry_date = COALESCE(?, entry_date),
    entry_time = COALESCE(?, entry_time),
    exit_date = COALESCE(?, exit_date),
    exit_time = COALESCE(?, exit_time),
    pass_issued = COALESCE(?, pass_issued),
    visitor_type = COALESCE(?, visitor_type),
    status = COALESCE(?, status),
    remarks = COALESCE(?, remarks),
    updated_by = COALESCE(?, updated_by),
    updated_at = CURRENT_TIMESTAMP
  WHERE id = ?
`;

export const DELETE_VISITOR_RECORD = `DELETE FROM visitor_records WHERE id = ?`;

export const GET_VISITOR_RECORDS_BY_STATUS = `
  SELECT * FROM visitor_records WHERE pass_issued = ? ORDER BY entry_date DESC
`;

export const GET_VISITOR_RECORDS_BY_TYPE = `
  SELECT * FROM visitor_records WHERE visitor_type = ? ORDER BY entry_date DESC
`;

export const GET_ACTIVE_VISITORS = `
  SELECT * FROM visitor_records 
  WHERE status = 'active' AND exit_date IS NULL 
  ORDER BY entry_date DESC, entry_time DESC
`;

export const GET_VISITOR_RECORDS_BY_DATE_RANGE = `
  SELECT * FROM visitor_records 
  WHERE entry_date BETWEEN ? AND ? 
  ORDER BY entry_date DESC, entry_time DESC
`;

export const SEARCH_VISITOR_RECORDS = `
  SELECT * FROM visitor_records 
  WHERE visitor_name LIKE ? OR visitor_id LIKE ? OR contact_no LIKE ? OR purpose_of_visit LIKE ?
  ORDER BY entry_date DESC, entry_time DESC
`;
