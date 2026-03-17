import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

const router = Router();

// Utility Routes (MOVE THESE UP)
router.get("/vendors/approved", asyncHandler(handler.getApprovedVendors));
router.get("/vendor-info/:vendorName", asyncHandler(handler.getVendorInfoByName));
router.get("/search", asyncHandler(handler.searchItemsPo)); // This should be before /:id

// Purchase Order Routes
router.get("/", asyncHandler(handler.getAllPurchaseOrders));
router.post("/", asyncHandler(handler.createPurchaseOrder));
router.get("/:id/total", asyncHandler(handler.getPOTotal));
router.get("/:id", asyncHandler(handler.getPurchaseOrderById)); // Dynamic parameter route comes after specific routes
router.put("/:id", asyncHandler(handler.updatePurchaseOrder));
router.delete("/:id", asyncHandler(handler.deletePurchaseOrder));
router.patch("/:id/status", asyncHandler(handler.updatePurchaseOrderStatus));

// Purchase Order Items Routes
router.get("/:id/items", asyncHandler(handler.getPOItems));
router.post("/:id/items", asyncHandler(handler.createPOItem));
router.put("/:poId/items/:itemId", asyncHandler(handler.updatePOItem));
router.delete("/:poId/items/:itemId", asyncHandler(handler.deletePOItem));

// Add new route for updating GST
router.patch("/:id/gst", asyncHandler(handler.updatePOGst));

// Purchase Order Item Usage Tracking Routes
router.get("/:poId/items/available", asyncHandler(handler.getAvailablePOItems));
router.put("/:poId/items/:itemId/usage", asyncHandler(handler.updatePOItemUsage));
router.get("/:poId/items/usage-status", asyncHandler(handler.getPOItemUsageStatus));

export default router;