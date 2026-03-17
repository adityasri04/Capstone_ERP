// Machine Maintenance SQL Queries

// Get all machine maintenance records
export const GET_ALL_MACHINE_MAINTENANCE = `
  SELECT 
    id,
    machine_id,
    machine_name,
    machine_type,
    model_number,
    hsn_number,
    item_code,
    specifications,
    criticality_level,
    installation_date,
    warranty_expiry_date,
    schedule_id,
    maintenance_type,
    frequency,
    last_maintenance_date,
    due_date,
    alert_before_days,
    assigned_to,
    log_id,
    maintenance_date,
    performed_by,
    next_scheduled_date,
    down_time,
    observations,
    status,
    created_at,
    updated_at,
    created_by,
    updated_by
  FROM machine_maintenance_records
  ORDER BY created_at DESC
`;

// Get machine maintenance record by ID
export const GET_MACHINE_MAINTENANCE_BY_ID = `
  SELECT 
    id,
    machine_id,
    machine_name,
    machine_type,
    model_number,
    hsn_number,
    item_code,
    specifications,
    criticality_level,
    installation_date,
    warranty_expiry_date,
    schedule_id,
    maintenance_type,
    frequency,
    last_maintenance_date,
    due_date,
    alert_before_days,
    assigned_to,
    log_id,
    maintenance_date,
    performed_by,
    next_scheduled_date,
    down_time,
    observations,
    status,
    created_at,
    updated_at,
    created_by,
    updated_by
  FROM machine_maintenance_records
  WHERE id = ?
`;

// Get machine maintenance records by machine_id
export const GET_MACHINE_MAINTENANCE_BY_MACHINE_ID = `
  SELECT 
    id,
    machine_id,
    machine_name,
    machine_type,
    model_number,
    hsn_number,
    item_code,
    specifications,
    criticality_level,
    installation_date,
    warranty_expiry_date,
    schedule_id,
    maintenance_type,
    frequency,
    last_maintenance_date,
    due_date,
    alert_before_days,
    assigned_to,
    log_id,
    maintenance_date,
    performed_by,
    next_scheduled_date,
    down_time,
    observations,
    status,
    created_at,
    updated_at,
    created_by,
    updated_by
  FROM machine_maintenance_records
  WHERE machine_id = ?
  ORDER BY created_at DESC
`;

// Create new machine maintenance record
export const CREATE_MACHINE_MAINTENANCE = `
  INSERT INTO machine_maintenance_records (
    machine_id,
    machine_name,
    machine_type,
    model_number,
    hsn_number,
    item_code,
    specifications,
    criticality_level,
    installation_date,
    warranty_expiry_date,
    schedule_id,
    maintenance_type,
    frequency,
    last_maintenance_date,
    due_date,
    alert_before_days,
    assigned_to,
    log_id,
    maintenance_date,
    performed_by,
    next_scheduled_date,
    down_time,
    observations,
    status,
    created_by,
    updated_by
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

// Update machine maintenance record
export const UPDATE_MACHINE_MAINTENANCE = `
  UPDATE machine_maintenance_records SET
    machine_id = ?,
    machine_name = ?,
    machine_type = ?,
    model_number = ?,
    hsn_number = ?,
    item_code = ?,
    specifications = ?,
    criticality_level = ?,
    installation_date = ?,
    warranty_expiry_date = ?,
    schedule_id = ?,
    maintenance_type = ?,
    frequency = ?,
    last_maintenance_date = ?,
    due_date = ?,
    alert_before_days = ?,
    assigned_to = ?,
    log_id = ?,
    maintenance_date = ?,
    performed_by = ?,
    next_scheduled_date = ?,
    down_time = ?,
    observations = ?,
    status = ?,
    updated_at = CURRENT_TIMESTAMP,
    updated_by = ?
  WHERE id = ?
`;

// Delete machine maintenance record
export const DELETE_MACHINE_MAINTENANCE = `
  DELETE FROM machine_maintenance_records WHERE id = ?
`;

// Delete maintenance schedule (set schedule fields to null)
export const DELETE_MAINTENANCE_SCHEDULE = `
  UPDATE machine_maintenance_records 
  SET schedule_id = NULL,
      maintenance_type = NULL,
      frequency = NULL,
      last_maintenance_date = NULL,
      due_date = NULL,
      alert_before_days = NULL,
      assigned_to = NULL,
      status = 'inactive',
      updated_at = NOW(),
      updated_by = ?
  WHERE id = ? AND schedule_id = ?
`;

// Delete maintenance log (set log fields to null)
export const DELETE_MAINTENANCE_LOG = `
  UPDATE machine_maintenance_records 
  SET log_id = NULL,
      maintenance_date = NULL,
      performed_by = NULL,
      next_scheduled_date = NULL,
      down_time = NULL,
      observations = NULL,
      status = 'inactive',
      updated_at = NOW(),
      updated_by = ?
  WHERE id = ? AND log_id = ?
`;

// Get unique machines (for machine listing)
export const GET_UNIQUE_MACHINES = `
  SELECT 
    machine_id,
    MAX(machine_name) as machine_name,
    MAX(machine_type) as machine_type,
    MAX(model_number) as model_number,
    MAX(hsn_number) as hsn_number,
    MAX(item_code) as item_code,
    MAX(specifications) as specifications,
    MAX(criticality_level) as criticality_level,
    MAX(installation_date) as installation_date,
    COALESCE(
      MAX(CASE WHEN warranty_expiry_date IS NOT NULL THEN warranty_expiry_date END),
      MAX(warranty_expiry_date)
    ) as warranty_expiry_date,
    MAX(status) as status,
    MIN(id) as id,
    MAX(created_at) as created_at
  FROM machine_maintenance_records
  WHERE machine_id IS NOT NULL
  AND status = 'active'
  GROUP BY machine_id
  ORDER BY machine_name
`;

// Get maintenance schedules for a machine
export const GET_MAINTENANCE_SCHEDULES = `
  SELECT DISTINCT
    id,
    machine_id,
    schedule_id,
    maintenance_type,
    frequency,
    last_maintenance_date,
    due_date,
    alert_before_days,
    assigned_to,
    status
  FROM machine_maintenance_records
  WHERE machine_id = ? AND schedule_id IS NOT NULL
  ORDER BY due_date ASC
`;

// Get maintenance logs for a machine
export const GET_MAINTENANCE_LOGS = `
  SELECT DISTINCT
    id,
    machine_id,
    log_id,
    maintenance_date,
    maintenance_type,
    performed_by,
    next_scheduled_date,
    down_time,
    observations,
    status
  FROM machine_maintenance_records
  WHERE machine_id = ? AND log_id IS NOT NULL
  ORDER BY maintenance_date DESC
`;

// Get overdue maintenance
export const GET_OVERDUE_MAINTENANCE = `
  SELECT 
    machine_id,
    machine_name,
    maintenance_type,
    due_date,
    assigned_to,
    alert_before_days
  FROM machine_maintenance_records
  WHERE due_date < CURDATE() 
    AND status = 'active'
    AND schedule_id IS NOT NULL
  ORDER BY due_date ASC
`;

// Get upcoming maintenance (within alert_before_days)
export const GET_UPCOMING_MAINTENANCE = `
  SELECT 
    machine_id,
    machine_name,
    maintenance_type,
    due_date,
    assigned_to,
    alert_before_days,
    DATEDIFF(due_date, CURDATE()) as days_until_due
  FROM machine_maintenance_records
  WHERE due_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL alert_before_days DAY)
    AND status = 'active'
    AND schedule_id IS NOT NULL
  ORDER BY due_date ASC
`;
