import db from "../../utils/db";
import {
  GET_ALL_MACHINE_MAINTENANCE,
  GET_MACHINE_MAINTENANCE_BY_ID,
  GET_MACHINE_MAINTENANCE_BY_MACHINE_ID,
  CREATE_MACHINE_MAINTENANCE,
  UPDATE_MACHINE_MAINTENANCE,
  DELETE_MACHINE_MAINTENANCE,
  DELETE_MAINTENANCE_SCHEDULE,
  DELETE_MAINTENANCE_LOG,
  GET_UNIQUE_MACHINES,
  GET_MAINTENANCE_SCHEDULES,
  GET_MAINTENANCE_LOGS,
  GET_OVERDUE_MAINTENANCE,
  GET_UPCOMING_MAINTENANCE
} from "./sql";

// Interface for machine maintenance record
export interface MachineMaintenanceRecord {
  id?: number;
  machine_id?: string;
  machine_name?: string;
  machine_type?: string;
  model_number?: string;
  hsn_number?: string;
  item_code?: string;
  specifications?: string;
  criticality_level?: string;
  installation_date?: string;
  warranty_expiry_date?: string;
  schedule_id?: string;
  maintenance_type?: string;
  frequency?: string;
  last_maintenance_date?: string;
  due_date?: string;
  alert_before_days?: number;
  assigned_to?: string;
  log_id?: string;
  maintenance_date?: string;
  performed_by?: string;
  next_scheduled_date?: string;
  down_time?: string;
  observations?: any; // JSON field
  status?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
  updated_by?: string;
}

// Interface for machine details (unique machines)
export interface MachineDetails {
  machine_id: string;
  machine_name: string;
  machine_type: string;
  model_number?: string;
  hsn_number?: string;
  item_code?: string;
  specifications?: string;
  criticality_level?: string;
  installation_date?: string;
  warranty_expiry_date?: string;
  status?: string;
}

// Interface for maintenance schedule (frontend format)
export interface MaintenanceSchedule {
  id?: number;
  machineID: string;
  scheduleID?: string;
  maintenanceType?: string;
  frequency?: string;
  lastMaintenanceDate?: string;
  dueDate?: string;
  alertbeforeDays?: number;
  assignedTo?: string;
  status?: string;
}

// Interface for maintenance log (frontend format)
export interface MaintenanceLog {
  id?: number;
  machineID: string;
  logID?: string;
  maintenanceDate?: string;
  maintenanceType?: string;
  performedBy?: string;
  nextScheduledDate?: string;
  downTime?: string;
  observations?: any;
  status?: string;
}

// Get all machine maintenance records
export async function getAllMachineMaintenance(): Promise<MachineMaintenanceRecord[]> {
  console.log("[Backend] getAllMachineMaintenance called");
  const [rows] = await db.query(GET_ALL_MACHINE_MAINTENANCE);
  console.log(`[Backend] Found ${(rows as any[]).length} machine maintenance records`);
  return rows as MachineMaintenanceRecord[];
}

// Get machine maintenance record by ID
export async function getMachineMaintenanceById(id: number): Promise<MachineMaintenanceRecord | null> {
  console.log(`[Backend] getMachineMaintenanceById called with id: ${id}`);
  const [rows] = await db.query(GET_MACHINE_MAINTENANCE_BY_ID, [id]);
  const records = rows as MachineMaintenanceRecord[];
  console.log(`[Backend] Found ${records.length} record(s) for id: ${id}`);
  return records.length > 0 ? records[0] : null;
}

// Get machine maintenance records by machine ID
export async function getMachineMaintenanceByMachineId(machineId: string): Promise<MachineMaintenanceRecord[]> {
  console.log(`[Backend] getMachineMaintenanceByMachineId called with machineId: ${machineId}`);
  const [rows] = await db.query(GET_MACHINE_MAINTENANCE_BY_MACHINE_ID, [machineId]);
  console.log(`[Backend] Found ${(rows as any[]).length} records for machineId: ${machineId}`);
  return rows as MachineMaintenanceRecord[];
}

// Create new machine maintenance record
export async function createMachineMaintenance(record: MachineMaintenanceRecord, createdBy: string): Promise<number> {
  console.log("[Backend] createMachineMaintenance called");
  console.log("[Backend] Record data:", record);
  
  const result = await db.query(CREATE_MACHINE_MAINTENANCE, [
    record.machine_id,
    record.machine_name,
    record.machine_type,
    record.model_number,
    record.hsn_number,
    record.item_code,
    record.specifications,
    record.criticality_level,
    record.installation_date,
    record.warranty_expiry_date,
    record.schedule_id,
    record.maintenance_type,
    record.frequency,
    record.last_maintenance_date,
    record.due_date,
    record.alert_before_days,
    record.assigned_to,
    record.log_id,
    record.maintenance_date,
    record.performed_by,
    record.next_scheduled_date,
    record.down_time,
    record.observations ? JSON.stringify(record.observations) : null,
    record.status || 'active',
    createdBy,
    createdBy
  ]);
  
  const insertResult = result[0] as any;
  const newId = insertResult.insertId;
  console.log(`[Backend] Created machine maintenance record with ID: ${newId}`);
  return newId;
}

// Update machine maintenance record
export async function updateMachineMaintenance(id: number, record: MachineMaintenanceRecord, updatedBy: string): Promise<boolean> {
  console.log(`[Backend] updateMachineMaintenance called with id: ${id}`);
  console.log("[Backend] Update data:", record);
  
  const result = await db.query(UPDATE_MACHINE_MAINTENANCE, [
    record.machine_id,
    record.machine_name,
    record.machine_type,
    record.model_number,
    record.hsn_number,
    record.item_code,
    record.specifications,
    record.criticality_level,
    record.installation_date,
    record.warranty_expiry_date,
    record.schedule_id,
    record.maintenance_type,
    record.frequency,
    record.last_maintenance_date,
    record.due_date,
    record.alert_before_days,
    record.assigned_to,
    record.log_id,
    record.maintenance_date,
    record.performed_by,
    record.next_scheduled_date,
    record.down_time,
    record.observations ? JSON.stringify(record.observations) : null,
    record.status || 'active',
    updatedBy,
    id
  ]);
  
  const updateResult = result[0] as any;
  const affectedRows = updateResult.affectedRows;
  console.log(`[Backend] Updated ${affectedRows} record(s) for id: ${id}`);
  return affectedRows > 0;
}

// Delete machine maintenance record
export async function deleteMachineMaintenance(id: number): Promise<boolean> {
  console.log(`[Backend] deleteMachineMaintenance called with id: ${id}`);
  
  const result = await db.query(DELETE_MACHINE_MAINTENANCE, [id]);
  const deleteResult = result[0] as any;
  const affectedRows = deleteResult.affectedRows;
  console.log(`[Backend] Deleted ${affectedRows} record(s) for id: ${id}`);
  return affectedRows > 0;
}

// Delete all maintenance records for a machine
export async function deleteMachineMaintenanceByMachineId(machineId: string): Promise<boolean> {
  console.log(`[Backend] deleteMachineMaintenanceByMachineId called with machineId: ${machineId}`);
  
  const result = await db.query(`DELETE FROM machine_maintenance_records WHERE machine_id = ?`, [machineId]);
  const deleteResult = result[0] as any;
  const affectedRows = deleteResult.affectedRows;
  console.log(`[Backend] Deleted ${affectedRows} record(s) for machineId: ${machineId}`);
  return affectedRows > 0;
}

// Get unique machines (for machine listing)
export async function getUniqueMachines(): Promise<MachineDetails[]> {
  console.log("[Backend] getUniqueMachines called");
  const [rows] = await db.query(GET_UNIQUE_MACHINES);
  console.log(`[Backend] Found ${(rows as any[]).length} unique machines`);
  return rows as MachineDetails[];
}

// Get maintenance schedules for a machine
export async function getMaintenanceSchedules(machineId: string): Promise<MaintenanceSchedule[]> {
  console.log(`[Backend] getMaintenanceSchedules called with machineId: ${machineId}`);
  const [rows] = await db.query(GET_MAINTENANCE_SCHEDULES, [machineId]);
  console.log(`[Backend] Found ${(rows as any[]).length} schedules for machineId: ${machineId}`);
  
  // Transform the data to match frontend expectations
  const schedules = (rows as any[]).map(row => ({
    id: row.id,
    machineID: row.machine_id,
    scheduleID: row.schedule_id,
    maintenanceType: row.maintenance_type,
    frequency: row.frequency,
    lastMaintenanceDate: row.last_maintenance_date,
    dueDate: row.due_date,
    alertbeforeDays: row.alert_before_days,
    assignedTo: row.assigned_to,
    status: row.status
  })).filter(schedule => schedule.scheduleID !== null); // Only return records with schedule data
  
  return schedules;
}

// Get maintenance logs for a machine
export async function getMaintenanceLogs(machineId: string): Promise<MaintenanceLog[]> {
  console.log(`[Backend] getMaintenanceLogs called with machineId: ${machineId}`);
  const [rows] = await db.query(GET_MAINTENANCE_LOGS, [machineId]);
  console.log(`[Backend] Found ${(rows as any[]).length} logs for machineId: ${machineId}`);
  
  // Transform the data to match frontend expectations
  const logs = (rows as any[]).map(row => ({
    id: row.id,
    machineID: row.machine_id,
    logID: row.log_id,
    maintenanceDate: row.maintenance_date,
    maintenanceType: row.maintenance_type,
    performedBy: row.performed_by,
    nextScheduledDate: row.next_scheduled_date,
    downTime: row.down_time,
    observations: row.observations,
    status: row.status
  })).filter(log => log.logID !== null); // Only return records with log data
  
  return logs;
}

// Get overdue maintenance
export async function getOverdueMaintenance(): Promise<any[]> {
  console.log("[Backend] getOverdueMaintenance called");
  const [rows] = await db.query(GET_OVERDUE_MAINTENANCE);
  console.log(`[Backend] Found ${(rows as any[]).length} overdue maintenance records`);
  return rows as any[];
}

// Get upcoming maintenance
export async function getUpcomingMaintenance(): Promise<any[]> {
  console.log("[Backend] getUpcomingMaintenance called");
  const [rows] = await db.query(GET_UPCOMING_MAINTENANCE);
  console.log(`[Backend] Found ${(rows as any[]).length} upcoming maintenance records`);
  return rows as any[];
}

// Helper function to get machine details by machine ID
export async function getMachineDetailsByMachineId(machineId: string): Promise<MachineDetails | null> {
  console.log(`[Backend] getMachineDetailsByMachineId called with machineId: ${machineId}`);
  const [rows] = await db.query(GET_UNIQUE_MACHINES);
  const machines = rows as MachineDetails[];
  const machine = machines.find(m => m.machine_id === machineId);
  console.log(`[Backend] Found machine:`, machine);
  return machine || null;
}

// Helper function to generate unique IDs
export function generateMachineId(): string {
  return `MCH-${Date.now().toString().slice(-6)}`;
}

export function generateScheduleId(): string {
  return `SCH-${Date.now().toString().slice(-6)}`;
}

export function generateLogId(): string {
  return `LOG-${Date.now().toString().slice(-6)}`;
}

// Delete maintenance schedule
export async function deleteMaintenanceSchedule(recordId: number, scheduleId: string, updatedBy: string = 'system'): Promise<boolean> {
  console.log(`[Backend] deleteMaintenanceSchedule called with recordId: ${recordId}, scheduleId: ${scheduleId}`);
  
  try {
    const [result] = await db.query(DELETE_MAINTENANCE_SCHEDULE, [updatedBy, recordId, scheduleId]);
    const affectedRows = (result as any).affectedRows;
    console.log(`[Backend] Delete schedule result:`, affectedRows);
    
    return affectedRows > 0;
  } catch (error) {
    console.error("Error deleting maintenance schedule:", error);
    throw error;
  }
}

// Delete maintenance log
export async function deleteMaintenanceLog(recordId: number, logId: string, updatedBy: string = 'system'): Promise<boolean> {
  console.log(`[Backend] deleteMaintenanceLog called with recordId: ${recordId}, logId: ${logId}`);
  
  try {
    const [result] = await db.query(DELETE_MAINTENANCE_LOG, [updatedBy, recordId, logId]);
    const affectedRows = (result as any).affectedRows;
    console.log(`[Backend] Delete log result:`, affectedRows);
    
    return affectedRows > 0;
  } catch (error) {
    console.error("Error deleting maintenance log:", error);
    throw error;
  }
}
