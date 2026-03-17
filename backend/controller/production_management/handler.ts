import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

/**
 * Get all BOMs for production management
 */
export async function getAllBoms(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getAllBomsService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get BOM details by ID
 */
export async function getBomById(req: Request, res: Response, next: NextFunction) {
  try {
    const bomId = req.params.bomId;
    const result = await service.getBomByIdService(bomId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get products for a BOM
 */
export async function getBomProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const bomId = req.params.bomId;
    const result = await service.getBomProductsService(bomId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get product details with plan by BOM product ID
 */
export async function getProductWithPlanByBomProductId(req: Request, res: Response, next: NextFunction) {
  try {
    const bomProductId = req.params.bomProductId;
    const result = await service.getProductWithPlanByBomProductIdService(bomProductId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get all steps for a product
 */
export async function getStepsByProductId(req: Request, res: Response, next: NextFunction) {
  try {
    const bomProductId = req.params.bomProductId;
    const result = await service.getStepsByProductIdService(bomProductId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get step with detailed information
 */
export async function getStepWithDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const stepId = parseInt(req.params.stepId, 10);
    const result = await service.getStepWithDetailsService(stepId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get all parameters for a step
 */
export async function getParametersByStepId(req: Request, res: Response, next: NextFunction) {
  try {
    const stepId = parseInt(req.params.stepId, 10);
    const result = await service.getParametersByStepIdService(stepId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get all daily logs for a step
 */
export async function getDailyLogsByStepId(req: Request, res: Response, next: NextFunction) {
  try {
    const stepId = parseInt(req.params.stepId, 10);
    const result = await service.getDailyLogsByStepIdService(stepId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Create a daily log entry
 */
export async function createDailyLog(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createDailyLogService(req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Update a daily log entry
 */
export async function updateDailyLog(req: Request, res: Response, next: NextFunction) {
  try {
    const logId = parseInt(req.params.logId, 10);
    const result = await service.updateDailyLogService(logId, req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a daily log entry
 */
export async function deleteDailyLog(req: Request, res: Response, next: NextFunction) {
  try {
    const logId = parseInt(req.params.logId, 10);
    const result = await service.deleteDailyLogService(logId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Update parameter actual value
 */
export async function updateParameterActualValue(req: Request, res: Response, next: NextFunction) {
  try {
    const parameterId = parseInt(req.params.parameterId, 10);
    const { actual_value } = req.body;
    const result = await service.updateParameterActualValueService(parameterId, actual_value);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Update parameter checkbox
 */
export async function updateParameterCheckbox(req: Request, res: Response, next: NextFunction) {
  try {
    const parameterId = parseInt(req.params.parameterId, 10);
    const { check_box } = req.body;
    const result = await service.updateParameterCheckboxService(parameterId, check_box);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get step completion progress by date
 */
export async function getStepProgressByDate(req: Request, res: Response, next: NextFunction) {
  try {
    const stepId = parseInt(req.params.stepId, 10);
    const result = await service.getStepProgressByDateService(stepId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get all uncompleted steps
 */
export async function getUncompletedSteps(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getUncompletedStepsService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get production summary
 */
export async function getProductionSummary(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getProductionSummaryService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get recent daily logs
 */
export async function getRecentDailyLogs(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getRecentDailyLogsService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Add these functions to the existing file

/**
 * Check if all steps are completed for a production plan
 */
export async function checkAllStepsCompleted(req: Request, res: Response, next: NextFunction) {
  try {
    const planId = parseInt(req.params.planId, 10);
    const result = await service.checkAllStepsCompletedService(planId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get product details for inventory addition
 */
export async function getProductDetailsForInventory(req: Request, res: Response, next: NextFunction) {
  try {
    const planId = parseInt(req.params.planId, 10);
    const result = await service.getProductDetailsForInventoryService(planId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Mark production plan as closed and inventory added
 */
export async function markPlanInventoryAdded(req: Request, res: Response, next: NextFunction) {
  try {
    const planId = parseInt(req.params.planId, 10);
    const result = await service.markPlanInventoryAddedService(planId);
    res.send(getSuccess({ success: result }));
  } catch (error) {
    next(error);
  }
}

/**
 * Get production plan details with completion status
 */
export async function getProductionPlanWithStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const planId = parseInt(req.params.planId, 10);
    const result = await service.getProductionPlanWithStatusService(planId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}