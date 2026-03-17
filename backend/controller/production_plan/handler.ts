import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

/**
 * Get all BOMs for production planning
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
 * Get product details by BOM product ID
 */
export async function getProductByBomProductId(req: Request, res: Response, next: NextFunction) {
  try {
    const bomProductId = req.params.bomProductId;
    const result = await service.getProductByBomProductIdService(bomProductId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Check if a product already has a production plan
 */
export async function checkProductHasPlan(req: Request, res: Response, next: NextFunction) {
  try {
    const bomProductId = req.params.bomProductId;
    const hasPlan = await service.checkProductHasPlanService(bomProductId);
    res.send(getSuccess({ hasPlan }));
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new production plan
 */
export async function createProductionPlan(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createProductionPlanService(req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Update a production plan
 */
export async function updateProductionPlan(req: Request, res: Response, next: NextFunction) {
  try {
    const planId = parseInt(req.params.planId, 10);
    const result = await service.updateProductionPlanService(planId, req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a production plan
 */
export async function deleteProductionPlan(req: Request, res: Response, next: NextFunction) {
  try {
    const planId = parseInt(req.params.planId, 10);
    const result = await service.deleteProductionPlanService(planId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get production plan by ID
 */
export async function getProductionPlanById(req: Request, res: Response, next: NextFunction) {
  try {
    const planId = parseInt(req.params.planId, 10);
    const result = await service.getProductionPlanByIdService(planId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get all plans for a BOM product
 */
export async function getPlansByBomProductId(req: Request, res: Response, next: NextFunction) {
  try {
    const bomProductId = req.params.bomProductId;
    const result = await service.getPlansByBomProductIdService(bomProductId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Create a production step
 */
export async function createProductionStep(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createProductionStepService(req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Update a production step
 */
export async function updateProductionStep(req: Request, res: Response, next: NextFunction) {
  try {
    const stepId = parseInt(req.params.stepId, 10);
    const result = await service.updateProductionStepService(stepId, req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a production step
 */
export async function deleteProductionStep(req: Request, res: Response, next: NextFunction) {
  try {
    const stepId = parseInt(req.params.stepId, 10);
    const result = await service.deleteProductionStepService(stepId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get all steps for a production plan
 */
export async function getStepsByPlanId(req: Request, res: Response, next: NextFunction) {
  try {
    const planId = parseInt(req.params.planId, 10);
    const result = await service.getStepsByPlanIdService(planId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get step by ID
 */
export async function getStepById(req: Request, res: Response, next: NextFunction) {
  try {
    const stepId = parseInt(req.params.stepId, 10);
    const result = await service.getStepByIdService(stepId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Create a step parameter
 */
export async function createStepParameter(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createStepParameterService(req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Update a step parameter
 */
export async function updateStepParameter(req: Request, res: Response, next: NextFunction) {
  try {
    const parameterId = parseInt(req.params.parameterId, 10);
    const result = await service.updateStepParameterService(parameterId, req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a step parameter
 */
export async function deleteStepParameter(req: Request, res: Response, next: NextFunction) {
  try {
    const parameterId = parseInt(req.params.parameterId, 10);
    const result = await service.deleteStepParameterService(parameterId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Delete all parameters for a step
 */
export async function deleteAllStepParameters(req: Request, res: Response, next: NextFunction) {
  try {
    const stepId = parseInt(req.params.stepId, 10);
    const result = await service.deleteAllStepParametersService(stepId);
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
 * Get parameter by ID
 */
export async function getParameterById(req: Request, res: Response, next: NextFunction) {
  try {
    const parameterId = parseInt(req.params.parameterId, 10);
    const result = await service.getParameterByIdService(parameterId);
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
 * Get daily log by ID
 */
export async function getDailyLogById(req: Request, res: Response, next: NextFunction) {
  try {
    const logId = parseInt(req.params.logId, 10);
    const result = await service.getDailyLogByIdService(logId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get full production plan with steps, parameters, and daily logs
 */
export async function getFullPlan(req: Request, res: Response, next: NextFunction) {
  try {
    const planId = parseInt(req.params.planId, 10);
    const result = await service.getFullPlanService(planId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get steps with completion information
 */
export async function getStepsWithCompletion(req: Request, res: Response, next: NextFunction) {
  try {
    const planId = parseInt(req.params.planId, 10);
    const result = await service.getStepsWithCompletionService(planId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get summary of all plans with completion status
 */
export async function getPlansSummary(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getPlansSummaryService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get recent plans with their statuses
 */
export async function getRecentPlans(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getRecentPlansService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Update step status
 */
export async function updateStepStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const stepId = parseInt(req.params.stepId, 10);
    const { status } = req.body;
    const result = await service.updateStepStatusService(stepId, status);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Create or update a full production plan with steps and parameters
 */
export async function saveFullPlan(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.saveFullPlanService(req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get all item master items for search
 */
export async function getAllItemMasterItems(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getAllItemMasterItemsService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Create a step item
 */
export async function createStepItem(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createStepItemService(req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Get all items for a step
 */
export async function getStepItemsByStepId(req: Request, res: Response, next: NextFunction) {
  try {
    const stepId = parseInt(req.params.stepId, 10);
    const result = await service.getStepItemsByStepIdService(stepId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a step item
 */
export async function deleteStepItem(req: Request, res: Response, next: NextFunction) {
  try {
    const itemId = parseInt(req.params.itemId, 10);
    const result = await service.deleteStepItemService(itemId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

/**
 * Delete all items for a step
 */
export async function deleteAllStepItems(req: Request, res: Response, next: NextFunction) {
  try {
    const stepId = parseInt(req.params.stepId, 10);
    const result = await service.deleteAllStepItemsService(stepId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}