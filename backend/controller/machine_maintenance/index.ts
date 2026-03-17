import { Router } from "express";
import {
  get_all_machine_maintenance,
  get_machine_maintenance_by_id,
  get_machine_maintenance_by_machine_id,
  create_machine_maintenance,
  update_machine_maintenance,
  delete_machine_maintenance,
  delete_machine_maintenance_by_machine_id,
  delete_maintenance_schedule,
  delete_maintenance_log,
  get_unique_machines,
  get_maintenance_schedules,
  get_maintenance_logs,
  get_overdue_maintenance,
  get_upcoming_maintenance,
  create_machine,
  create_maintenance_schedule,
  create_maintenance_log
} from "./handler";

const router = Router();

// Machine Maintenance CRUD routes
router.get("/", get_all_machine_maintenance);
router.get("/machines", get_unique_machines);
router.get("/overdue", get_overdue_maintenance);
router.get("/upcoming", get_upcoming_maintenance);
router.get("/:id", get_machine_maintenance_by_id);
router.post("/", create_machine_maintenance);
router.put("/:id", update_machine_maintenance);
router.delete("/:id", delete_machine_maintenance);
router.delete("/machine/:machineId", delete_machine_maintenance_by_machine_id);

// Machine-specific routes
router.get("/machine/:machineId", get_machine_maintenance_by_machine_id);
router.get("/machine/:machineId/schedules", get_maintenance_schedules);
router.get("/machine/:machineId/logs", get_maintenance_logs);

// Specific creation routes for different types
router.post("/machine", create_machine);
router.post("/schedule", create_maintenance_schedule);
router.post("/log", create_maintenance_log);

// Delete routes for schedules and logs
router.delete("/schedule/:recordId/:scheduleId", delete_maintenance_schedule);
router.delete("/log/:recordId/:logId", delete_maintenance_log);

export default router;
