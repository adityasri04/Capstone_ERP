import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import {
  createVisitorRecord,
  getAllVisitorRecords,
  getVisitorRecordById,
  getVisitorRecordByVisitorId,
  updateVisitorRecord,
  deleteVisitorRecord,
  getVisitorRecordsByStatus,
  getVisitorRecordsByType,
  getActiveVisitors,
  getVisitorRecordsByDateRange,
  searchVisitorRecords,
  VisitorRecord
} from "./service";

// Create a new visitor record
export const create_visitor_record = asyncHandler(async (req: Request, res: Response) => {
  try {
    console.log("[Handler] Creating visitor record:", req.body);
    
    const visitorData: VisitorRecord = req.body;
    
    // Validate required fields
    if (!visitorData.visitor_id || !visitorData.visitor_name) {
      res.status(400).json({
        success: false,
        message: "Visitor ID and Visitor Name are required"
      });
      return;
    }

    const result = await createVisitorRecord(visitorData);
    
    res.status(201).json({
      success: true,
      message: "Visitor record created successfully",
      data: result
    });
  } catch (error: any) {
    console.error("[Handler] Error creating visitor record:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to create visitor record"
    });
  }
});

// Get all visitor records
export const get_all_visitor_records = asyncHandler(async (req: Request, res: Response) => {
  try {
    console.log("[Handler] Fetching all visitor records");
    
    const visitorRecords = await getAllVisitorRecords();
    
    res.status(200).json({
      success: true,
      message: "Visitor records fetched successfully",
      data: visitorRecords
    });
  } catch (error: any) {
    console.error("[Handler] Error fetching visitor records:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch visitor records"
    });
  }
});

// Get visitor record by ID
export const get_visitor_record_by_id = asyncHandler(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    console.log(`[Handler] Fetching visitor record by ID: ${id}`);
    
    if (!id || isNaN(Number(id))) {
      res.status(400).json({
        success: false,
        message: "Valid visitor record ID is required"
      });
      return;
    }

    const visitorRecord = await getVisitorRecordById(Number(id));
    
    if (!visitorRecord) {
      res.status(404).json({
        success: false,
        message: "Visitor record not found"
      });
      return;
    }
    
    res.status(200).json({
      success: true,
      message: "Visitor record fetched successfully",
      data: visitorRecord
    });
  } catch (error: any) {
    console.error("[Handler] Error fetching visitor record:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch visitor record"
    });
  }
});

// Get visitor record by visitor ID
export const get_visitor_record_by_visitor_id = asyncHandler(async (req: Request, res: Response) => {
  try {
    const { visitorId } = req.params;
    console.log(`[Handler] Fetching visitor record by visitor ID: ${visitorId}`);
    
    if (!visitorId) {
      res.status(400).json({
        success: false,
        message: "Visitor ID is required"
      });
      return;
    }

    const visitorRecord = await getVisitorRecordByVisitorId(visitorId);
    
    if (!visitorRecord) {
      res.status(404).json({
        success: false,
        message: "Visitor record not found"
      });
      return;
    }
    
    res.status(200).json({
      success: true,
      message: "Visitor record fetched successfully",
      data: visitorRecord
    });
  } catch (error: any) {
    console.error("[Handler] Error fetching visitor record:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch visitor record"
    });
  }
});

// Update visitor record
export const update_visitor_record = asyncHandler(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    console.log(`[Handler] Updating visitor record ID: ${id}`, updateData);
    
    if (!id || isNaN(Number(id))) {
      res.status(400).json({
        success: false,
        message: "Valid visitor record ID is required"
      });
      return;
    }

    const result = await updateVisitorRecord(Number(id), updateData);
    
    res.status(200).json({
      success: true,
      message: "Visitor record updated successfully",
      data: result
    });
  } catch (error: any) {
    console.error("[Handler] Error updating visitor record:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to update visitor record"
    });
  }
});

// Delete visitor record
export const delete_visitor_record = asyncHandler(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    console.log(`[Handler] Deleting visitor record ID: ${id}`);
    
    if (!id || isNaN(Number(id))) {
      res.status(400).json({
        success: false,
        message: "Valid visitor record ID is required"
      });
      return;
    }

    const result = await deleteVisitorRecord(Number(id));
    
    res.status(200).json({
      success: true,
      message: "Visitor record deleted successfully",
      data: result
    });
  } catch (error: any) {
    console.error("[Handler] Error deleting visitor record:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to delete visitor record"
    });
  }
});

// Get visitor records by status
export const get_visitor_records_by_status = asyncHandler(async (req: Request, res: Response) => {
  try {
    const { status } = req.params;
    console.log(`[Handler] Fetching visitor records by status: ${status}`);
    
    if (!status) {
      res.status(400).json({
        success: false,
        message: "Status is required"
      });
      return;
    }

    const visitorRecords = await getVisitorRecordsByStatus(status);
    
    res.status(200).json({
      success: true,
      message: "Visitor records fetched successfully",
      data: visitorRecords
    });
  } catch (error: any) {
    console.error("[Handler] Error fetching visitor records by status:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch visitor records"
    });
  }
});

// Get visitor records by type
export const get_visitor_records_by_type = asyncHandler(async (req: Request, res: Response) => {
  try {
    const { type } = req.params;
    console.log(`[Handler] Fetching visitor records by type: ${type}`);
    
    if (!type) {
      res.status(400).json({
        success: false,
        message: "Visitor type is required"
      });
      return;
    }

    const visitorRecords = await getVisitorRecordsByType(type);
    
    res.status(200).json({
      success: true,
      message: "Visitor records fetched successfully",
      data: visitorRecords
    });
  } catch (error: any) {
    console.error("[Handler] Error fetching visitor records by type:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch visitor records"
    });
  }
});

// Get active visitors
export const get_active_visitors = asyncHandler(async (req: Request, res: Response) => {
  try {
    console.log("[Handler] Fetching active visitors");
    
    const activeVisitors = await getActiveVisitors();
    
    res.status(200).json({
      success: true,
      message: "Active visitors fetched successfully",
      data: activeVisitors
    });
  } catch (error: any) {
    console.error("[Handler] Error fetching active visitors:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch active visitors"
    });
  }
});

// Get visitor records by date range
export const get_visitor_records_by_date_range = asyncHandler(async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    console.log(`[Handler] Fetching visitor records from ${startDate} to ${endDate}`);
    
    if (!startDate || !endDate) {
      res.status(400).json({
        success: false,
        message: "Start date and end date are required"
      });
      return;
    }

    const visitorRecords = await getVisitorRecordsByDateRange(startDate as string, endDate as string);
    
    res.status(200).json({
      success: true,
      message: "Visitor records fetched successfully",
      data: visitorRecords
    });
  } catch (error: any) {
    console.error("[Handler] Error fetching visitor records by date range:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch visitor records"
    });
  }
});

// Search visitor records
export const search_visitor_records = asyncHandler(async (req: Request, res: Response) => {
  try {
    const { q } = req.query;
    console.log(`[Handler] Searching visitor records with term: ${q}`);
    
    if (!q) {
      res.status(400).json({
        success: false,
        message: "Search query is required"
      });
      return;
    }

    const visitorRecords = await searchVisitorRecords(q as string);
    
    res.status(200).json({
      success: true,
      message: "Visitor records fetched successfully",
      data: visitorRecords
    });
  } catch (error: any) {
    console.error("[Handler] Error searching visitor records:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to search visitor records"
    });
  }
});
