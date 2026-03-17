import { Router } from "express";
import asyncHandler from "express-async-handler";
import { 
  getItemsBySalesOrderId, 
  createItem, 
  updateItem, 
  deleteItem,
  getAllItems,
  getItemById
} from "./handler";
import { debugTableStructure } from "./handler";

const router = Router();

// Get all items
router.get("/", asyncHandler(getAllItems));

// Debug endpoint to check table structure
router.get("/debug/structure", asyncHandler(debugTableStructure));

// Health check endpoint
router.get("/health", asyncHandler(async (req, res) => {
  try {
    const dbModule = await import("../../utils/db");
    const db = dbModule.default;
    await db.query('SELECT 1 as health');
    res.json({ success: true, message: "Database connection healthy" });
  } catch (error) {
    res.status(500).json({ success: false, error: "Database connection failed", details: String(error) });
  }
}));

// Create new item
router.post("/", asyncHandler(createItem));

// Get items by sales order ID
router.get("/sales-order/:salesOrderId", asyncHandler(getItemsBySalesOrderId));

// Individual item operations
router.get("/:id", asyncHandler(getItemById));
router.put("/:id", asyncHandler(updateItem));
router.delete("/:id", asyncHandler(deleteItem));

export default router;
