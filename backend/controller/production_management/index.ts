import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

const router = Router();

// BOM routes for production management
router.get("/boms", asyncHandler(handler.getAllBoms));
router.get("/boms/:bomId", asyncHandler(handler.getBomById));
router.get("/boms/:bomId/products", asyncHandler(handler.getBomProducts));

// Product routes
router.get("/products/:bomProductId", asyncHandler(handler.getProductWithPlanByBomProductId));
router.get("/products/:bomProductId/steps", asyncHandler(handler.getStepsByProductId));

// Step detailed information
router.get("/steps/:stepId", asyncHandler(handler.getStepWithDetails));
router.get("/steps/:stepId/parameters", asyncHandler(handler.getParametersByStepId));
router.get("/steps/:stepId/logs", asyncHandler(handler.getDailyLogsByStepId));
router.get("/steps/:stepId/progress", asyncHandler(handler.getStepProgressByDate));

// Daily log management
router.post("/logs", asyncHandler(handler.createDailyLog));
router.put("/logs/:logId", asyncHandler(handler.updateDailyLog));
router.delete("/logs/:logId", asyncHandler(handler.deleteDailyLog));

// Parameter updates
router.put("/parameters/:parameterId/actual-value", asyncHandler(handler.updateParameterActualValue));
router.put("/parameters/:parameterId/check-box", asyncHandler(handler.updateParameterCheckbox));

// Reporting and summary
router.get("/uncompleted-steps", asyncHandler(handler.getUncompletedSteps));
router.get("/summary", asyncHandler(handler.getProductionSummary));
router.get("/recent-logs", asyncHandler(handler.getRecentDailyLogs));

// Add these routes to the existing file

// Production plan completion and inventory routes
router.get("/plans/:planId/completion-status", asyncHandler(handler.checkAllStepsCompleted));
router.get("/plans/:planId/product-details", asyncHandler(handler.getProductDetailsForInventory));
router.get("/plans/:planId/with-status", asyncHandler(handler.getProductionPlanWithStatus));
router.post("/plans/:planId/mark-inventory-added", asyncHandler(handler.markPlanInventoryAdded));

export default router;