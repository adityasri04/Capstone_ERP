import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

const router = Router();

// BOM routes for production planning
router.get("/boms", asyncHandler(handler.getAllBoms));
router.get("/boms/:bomId", asyncHandler(handler.getBomById));
router.get("/boms/:bomId/products", asyncHandler(handler.getBomProducts));

// Product routes
router.get("/products/:bomProductId", asyncHandler(handler.getProductByBomProductId));
router.get("/products/:bomProductId/has-plan", asyncHandler(handler.checkProductHasPlan));
router.get("/products/:bomProductId/plans", asyncHandler(handler.getPlansByBomProductId));

// Production plan routes
router.post("/plans", asyncHandler(handler.createProductionPlan));
router.get("/plans/:planId", asyncHandler(handler.getProductionPlanById));
router.put("/plans/:planId", asyncHandler(handler.updateProductionPlan));
router.delete("/plans/:planId", asyncHandler(handler.deleteProductionPlan));
router.get("/plans/:planId/full", asyncHandler(handler.getFullPlan));
router.get("/plans/:planId/steps", asyncHandler(handler.getStepsByPlanId));
router.get("/plans/:planId/steps-completion", asyncHandler(handler.getStepsWithCompletion));
router.post("/plans/full", asyncHandler(handler.saveFullPlan));

// Step routes
router.post("/steps", asyncHandler(handler.createProductionStep));
router.get("/steps/:stepId", asyncHandler(handler.getStepById));
router.put("/steps/:stepId", asyncHandler(handler.updateProductionStep));
router.delete("/steps/:stepId", asyncHandler(handler.deleteProductionStep));
router.put("/steps/:stepId/status", asyncHandler(handler.updateStepStatus));

// Parameter routes
router.post("/parameters", asyncHandler(handler.createStepParameter));
router.get("/steps/:stepId/parameters", asyncHandler(handler.getParametersByStepId));
router.get("/parameters/:parameterId", asyncHandler(handler.getParameterById));
router.put("/parameters/:parameterId", asyncHandler(handler.updateStepParameter));
router.delete("/parameters/:parameterId", asyncHandler(handler.deleteStepParameter));
router.delete("/steps/:stepId/parameters", asyncHandler(handler.deleteAllStepParameters));

// Daily log routes
router.post("/logs", asyncHandler(handler.createDailyLog));
router.get("/logs/:logId", asyncHandler(handler.getDailyLogById));
router.put("/logs/:logId", asyncHandler(handler.updateDailyLog));
router.delete("/logs/:logId", asyncHandler(handler.deleteDailyLog));
router.get("/steps/:stepId/logs", asyncHandler(handler.getDailyLogsByStepId));

// Summary and reporting routes
router.get("/summary", asyncHandler(handler.getPlansSummary));
router.get("/recent", asyncHandler(handler.getRecentPlans));


// Add these routes to the router

// Item master search route
router.get("/item-master", asyncHandler(handler.getAllItemMasterItems));

// Step items routes
router.post("/step-items", asyncHandler(handler.createStepItem));
router.get("/steps/:stepId/items", asyncHandler(handler.getStepItemsByStepId));
router.delete("/step-items/:itemId", asyncHandler(handler.deleteStepItem));
router.delete("/steps/:stepId/items", asyncHandler(handler.deleteAllStepItems));

export default router;