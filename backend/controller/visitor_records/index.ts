import { Router } from "express";
import {
  create_visitor_record,
  get_all_visitor_records,
  get_visitor_record_by_id,
  get_visitor_record_by_visitor_id,
  update_visitor_record,
  delete_visitor_record,
  get_visitor_records_by_status,
  get_visitor_records_by_type,
  get_active_visitors,
  get_visitor_records_by_date_range,
  search_visitor_records
} from "./handler";

const router = Router();

// Create a new visitor record
router.post("/", create_visitor_record);

// Get all visitor records
router.get("/", get_all_visitor_records);

// Get visitor record by ID
router.get("/:id", get_visitor_record_by_id);

// Get visitor record by visitor ID
router.get("/visitor-id/:visitorId", get_visitor_record_by_visitor_id);

// Update visitor record
router.put("/:id", update_visitor_record);

// Delete visitor record
router.delete("/:id", delete_visitor_record);

// Get visitor records by status
router.get("/status/:status", get_visitor_records_by_status);

// Get visitor records by type
router.get("/type/:type", get_visitor_records_by_type);

// Get active visitors
router.get("/active/all", get_active_visitors);

// Get visitor records by date range
router.get("/date-range", get_visitor_records_by_date_range);

// Search visitor records
router.get("/search", search_visitor_records);

export default router;
