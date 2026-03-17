import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

const router = Router();

// MRP routes for listing BOMs and products
router.get("/boms", asyncHandler(handler.getAllBomsForMrp));
router.get("/boms/:bomId/products", asyncHandler(handler.getBomProductsForMrp));

// MRP routes for components and availability
router.get("/products/:productItemId/components", asyncHandler(handler.getProductComponentsWithAvailability));
router.get("/components/:componentId/batches/:itemId", asyncHandler(handler.getComponentBatches));
router.get("/components/:itemId/available-quantity", asyncHandler(handler.getTotalAvailableQuantity));
router.get("/components/:itemId/allocations", asyncHandler(handler.getBomProductItemWithAllocations));
router.get("/components/:componentId/batch-allocations", asyncHandler(handler.getBatchAllocationsForComponent));
router.get("/components/:componentId/details", asyncHandler(handler.getComponentDetails));

// MRP routes for batch allocation management
router.post("/batch-allocation", asyncHandler(handler.saveBatchAllocation));
router.delete("/batch-allocation/:batchId", asyncHandler(handler.deleteBatchAllocation));

// MRP routes for reporting and analysis
router.get("/summary-report", asyncHandler(handler.getMrpSummaryReport));
router.get("/inventory-shortages", asyncHandler(handler.getInventoryShortages));
router.get("/boms/:bomId/allocations", asyncHandler(handler.getAllocationsByBomId));
router.get("/boms/:bomId/allocation-status", asyncHandler(handler.checkBomAllocationStatus));


// Lock and status routes
router.post("/products/:productItemId/lock", asyncHandler(handler.lockProductAllocations));
router.get("/products/:productItemId/lock-status", asyncHandler(handler.checkProductLockStatus));

// Batch allocation edit routes
router.put("/batch-allocation/:batchId", asyncHandler(handler.updateBatchAllocation));
router.delete("/batch-allocation/:batchId/specific", asyncHandler(handler.deleteSpecificBatchAllocation));

export default router;