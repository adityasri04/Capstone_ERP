import { Request, Response } from "express";
import {
  getAllMachineMaintenance,
  getMachineMaintenanceById,
  getMachineMaintenanceByMachineId,
  createMachineMaintenance,
  updateMachineMaintenance,
  deleteMachineMaintenance,
  deleteMachineMaintenanceByMachineId,
  deleteMaintenanceSchedule,
  deleteMaintenanceLog,
  getUniqueMachines,
  getMaintenanceSchedules,
  getMaintenanceLogs,
  getOverdueMaintenance,
  getUpcomingMaintenance,
  getMachineDetailsByMachineId,
  generateMachineId,
  generateScheduleId,
  generateLogId,
  MachineMaintenanceRecord
} from "./service";

// Get all machine maintenance records
export async function get_all_machine_maintenance(req: Request, res: Response): Promise<void> {
  try {
    console.log("[Backend] get_all_machine_maintenance called");
    const records = await getAllMachineMaintenance();
    res.json({ success: true, payload: records });
  } catch (err) {
    console.error("Error in get_all_machine_maintenance:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Get machine maintenance record by ID
export async function get_machine_maintenance_by_id(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "id must be a number" });
      return;
    }
    
    const record = await getMachineMaintenanceById(id);
    
    if (!record) {
      res.status(404).json({ success: false, error: "Machine maintenance record not found" });
      return;
    }
    
    res.json({ success: true, payload: record });
  } catch (err) {
    console.error("Error in get_machine_maintenance_by_id:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Get machine maintenance records by machine ID
export async function get_machine_maintenance_by_machine_id(req: Request, res: Response): Promise<void> {
  try {
    const machineId = req.params.machineId;
    
    if (!machineId) {
      res.status(400).json({ success: false, error: "machineId is required" });
      return;
    }
    
    const records = await getMachineMaintenanceByMachineId(machineId);
    res.json({ success: true, payload: records });
  } catch (err) {
    console.error("Error in get_machine_maintenance_by_machine_id:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Create new machine maintenance record
export async function create_machine_maintenance(req: Request, res: Response): Promise<void> {
  try {
    console.log("[Backend] create_machine_maintenance called");
    console.log("[Backend] Request body:", req.body);
    
    const recordData: MachineMaintenanceRecord = req.body;
    const createdBy = req.body.created_by || "system"; // Get from auth middleware if available
    
    // Use provided IDs, don't generate random ones
    // Only generate IDs if they are truly missing and required
    if (!recordData.machine_id) {
      recordData.machine_id = generateMachineId();
    }
    
    const newId = await createMachineMaintenance(recordData, createdBy);
    
    // Return the created record
    const createdRecord = await getMachineMaintenanceById(newId);
    res.status(201).json({ success: true, payload: createdRecord });
  } catch (err) {
    console.error("Error in create_machine_maintenance:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Update machine maintenance record
export async function update_machine_maintenance(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "id must be a number" });
      return;
    }
    
    const recordData: MachineMaintenanceRecord = req.body;
    const updatedBy = req.body.updated_by || "system"; // Get from auth middleware if available
    
    const updated = await updateMachineMaintenance(id, recordData, updatedBy);
    
    if (!updated) {
      res.status(404).json({ success: false, error: "Machine maintenance record not found" });
      return;
    }
    
    // Return the updated record
    const updatedRecord = await getMachineMaintenanceById(id);
    res.json({ success: true, payload: updatedRecord });
  } catch (err) {
    console.error("Error in update_machine_maintenance:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Delete machine maintenance record
export async function delete_machine_maintenance(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "id must be a number" });
      return;
    }
    
    const deleted = await deleteMachineMaintenance(id);
    
    if (!deleted) {
      res.status(404).json({ success: false, error: "Machine maintenance record not found" });
      return;
    }
    
    res.json({ success: true, message: "Machine maintenance record deleted successfully" });
  } catch (err) {
    console.error("Error in delete_machine_maintenance:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Delete all maintenance records for a machine
export async function delete_machine_maintenance_by_machine_id(req: Request, res: Response): Promise<void> {
  try {
    const machineId = req.params.machineId;
    
    if (!machineId) {
      res.status(400).json({ success: false, error: "Machine ID is required" });
      return;
    }
    
    const deleted = await deleteMachineMaintenanceByMachineId(machineId);
    
    if (!deleted) {
      res.status(404).json({ success: false, error: "No machine maintenance records found for this machine" });
      return;
    }
    
    res.json({ success: true, message: "All machine maintenance records deleted successfully" });
  } catch (err) {
    console.error("Error in delete_machine_maintenance_by_machine_id:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Get unique machines (for machine listing)
export async function get_unique_machines(req: Request, res: Response): Promise<void> {
  try {
    console.log("[Backend] get_unique_machines called");
    const machines = await getUniqueMachines();
    res.json({ success: true, payload: machines });
  } catch (err) {
    console.error("Error in get_unique_machines:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Get maintenance schedules for a machine
export async function get_maintenance_schedules(req: Request, res: Response): Promise<void> {
  try {
    const machineId = req.params.machineId;
    
    if (!machineId) {
      res.status(400).json({ success: false, error: "machineId is required" });
      return;
    }
    
    const schedules = await getMaintenanceSchedules(machineId);
    res.json({ success: true, payload: schedules });
  } catch (err) {
    console.error("Error in get_maintenance_schedules:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Get maintenance logs for a machine
export async function get_maintenance_logs(req: Request, res: Response): Promise<void> {
  try {
    const machineId = req.params.machineId;
    
    if (!machineId) {
      res.status(400).json({ success: false, error: "machineId is required" });
      return;
    }
    
    const logs = await getMaintenanceLogs(machineId);
    res.json({ success: true, payload: logs });
  } catch (err) {
    console.error("Error in get_maintenance_logs:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Get overdue maintenance
export async function get_overdue_maintenance(req: Request, res: Response): Promise<void> {
  try {
    console.log("[Backend] get_overdue_maintenance called");
    const overdue = await getOverdueMaintenance();
    res.json({ success: true, payload: overdue });
  } catch (err) {
    console.error("Error in get_overdue_maintenance:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Get upcoming maintenance
export async function get_upcoming_maintenance(req: Request, res: Response): Promise<void> {
  try {
    console.log("[Backend] get_upcoming_maintenance called");
    const upcoming = await getUpcomingMaintenance();
    res.json({ success: true, payload: upcoming });
  } catch (err) {
    console.error("Error in get_upcoming_maintenance:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Create machine (add new machine)
export async function create_machine(req: Request, res: Response): Promise<void> {
  try {
    console.log("[Backend] create_machine called");
    console.log("[Backend] Request body:", req.body);
    
    const machineData: MachineMaintenanceRecord = {
      ...req.body,
      status: 'active'
    };
    
    // Use the provided machine_id from the form, don't generate a random one
    if (!machineData.machine_id) {
      machineData.machine_id = generateMachineId();
    }
    
    const createdBy = req.body.created_by || "system";
    const newId = await createMachineMaintenance(machineData, createdBy);
    
    // Return the created machine
    const createdMachine = await getMachineMaintenanceById(newId);
    res.status(201).json({ success: true, payload: createdMachine });
  } catch (err) {
    console.error("Error in create_machine:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Create maintenance schedule (creates new record for each schedule entry)
export async function create_maintenance_schedule(req: Request, res: Response): Promise<void> {
  try {
    console.log("[Backend] create_maintenance_schedule called");
    console.log("[Backend] Request body:", req.body);
    
    const scheduleData: MachineMaintenanceRecord = {
      ...req.body,
      status: 'active'
    };
    
    // Use the provided schedule_id from the form, don't generate a random one
    if (!scheduleData.schedule_id) {
      scheduleData.schedule_id = generateScheduleId();
    }
    
    const createdBy = req.body.created_by || "system";
    
    // First, get the machine details to fill in required fields
    const machineDetails = await getMachineDetailsByMachineId(scheduleData.machine_id!);
    if (!machineDetails) {
      res.status(404).json({ success: false, error: `Machine with ID ${scheduleData.machine_id} not found` });
      return;
    }
    
    // Fill in machine details
    scheduleData.machine_name = machineDetails.machine_name;
    scheduleData.machine_type = machineDetails.machine_type;
    scheduleData.model_number = machineDetails.model_number;
    scheduleData.hsn_number = machineDetails.hsn_number;
    scheduleData.item_code = machineDetails.item_code;
    scheduleData.specifications = machineDetails.specifications;
    scheduleData.criticality_level = machineDetails.criticality_level;
    scheduleData.installation_date = machineDetails.installation_date;
    scheduleData.warranty_expiry_date = machineDetails.warranty_expiry_date;
    
    // Clear log-related fields since this is a schedule entry, not a log
    scheduleData.log_id = undefined;
    scheduleData.maintenance_date = undefined;
    scheduleData.performed_by = undefined;
    scheduleData.next_scheduled_date = undefined;
    scheduleData.down_time = undefined;
    scheduleData.observations = undefined;
    
    const newId = await createMachineMaintenance(scheduleData, createdBy);
    
    if (newId) {
      // Return the created record
      const createdSchedule = await getMachineMaintenanceById(newId);
      res.status(201).json({ success: true, payload: createdSchedule });
    } else {
      res.status(500).json({ success: false, error: "Failed to create maintenance schedule" });
    }
  } catch (err) {
    console.error("Error in create_maintenance_schedule:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Create maintenance log (creates new record for each log entry)
export async function create_maintenance_log(req: Request, res: Response): Promise<void> {
  try {
    console.log("[Backend] create_maintenance_log called");
    console.log("[Backend] Request body:", req.body);
    
    const logData: MachineMaintenanceRecord = {
      ...req.body,
      status: 'active'
    };
    
    // Use the provided log_id from the form, don't generate a random one
    if (!logData.log_id) {
      logData.log_id = generateLogId();
    }
    
    const createdBy = req.body.created_by || "system";
    
    // First, get the machine details to fill in required fields
    const machineDetails = await getMachineDetailsByMachineId(logData.machine_id!);
    if (!machineDetails) {
      res.status(404).json({ success: false, error: `Machine with ID ${logData.machine_id} not found` });
      return;
    }
    
    // Fill in machine details
    logData.machine_name = machineDetails.machine_name;
    logData.machine_type = machineDetails.machine_type;
    logData.model_number = machineDetails.model_number;
    logData.hsn_number = machineDetails.hsn_number;
    logData.item_code = machineDetails.item_code;
    logData.specifications = machineDetails.specifications;
    logData.criticality_level = machineDetails.criticality_level;
    logData.installation_date = machineDetails.installation_date;
    logData.warranty_expiry_date = machineDetails.warranty_expiry_date;
    
    // Clear schedule-related fields since this is a log entry, not a schedule
    logData.schedule_id = undefined;
    // Don't clear maintenance_type - it should be preserved from the form
    logData.frequency = undefined;
    logData.last_maintenance_date = undefined;
    logData.due_date = undefined;
    logData.alert_before_days = undefined;
    logData.assigned_to = undefined;
    
    const newId = await createMachineMaintenance(logData, createdBy);
    
    if (newId) {
      // Return the created record
      const createdLog = await getMachineMaintenanceById(newId);
      res.status(201).json({ success: true, payload: createdLog });
    } else {
      res.status(500).json({ success: false, error: "Failed to create maintenance log" });
    }
  } catch (err) {
    console.error("Error in create_maintenance_log:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Delete maintenance schedule
export async function delete_maintenance_schedule(req: Request, res: Response): Promise<void> {
  try {
    console.log("[Backend] delete_maintenance_schedule called");
    const { recordId, scheduleId } = req.params;
    const updatedBy = req.body.updated_by || "system";

    if (!recordId || !scheduleId) {
      res.status(400).json({ success: false, error: "Record ID and Schedule ID are required" });
      return;
    }

    const recordIdNum = parseInt(recordId);
    if (isNaN(recordIdNum)) {
      res.status(400).json({ success: false, error: "Record ID must be a number" });
      return;
    }

    const deleted = await deleteMaintenanceSchedule(recordIdNum, scheduleId, updatedBy);

    if (deleted) {
      res.status(200).json({ success: true, message: "Maintenance schedule deleted successfully" });
    } else {
      res.status(404).json({ success: false, error: "Maintenance schedule not found or already deleted" });
    }
  } catch (err) {
    console.error("Error in delete_maintenance_schedule:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Delete maintenance log
export async function delete_maintenance_log(req: Request, res: Response): Promise<void> {
  try {
    console.log("[Backend] delete_maintenance_log called");
    const { recordId, logId } = req.params;
    const updatedBy = req.body.updated_by || "system";

    if (!recordId || !logId) {
      res.status(400).json({ success: false, error: "Record ID and Log ID are required" });
      return;
    }

    const recordIdNum = parseInt(recordId);
    if (isNaN(recordIdNum)) {
      res.status(400).json({ success: false, error: "Record ID must be a number" });
      return;
    }

    const deleted = await deleteMaintenanceLog(recordIdNum, logId, updatedBy);

    if (deleted) {
      res.status(200).json({ success: true, message: "Maintenance log deleted successfully" });
    } else {
      res.status(404).json({ success: false, error: "Maintenance log not found or already deleted" });
    }
  } catch (err) {
    console.error("Error in delete_maintenance_log:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

