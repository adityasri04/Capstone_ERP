import db from "../../utils/db";
import * as sql from "./sql";

/**
 * Get all BOMs for production management
 */
export async function getAllBomsService() {
  const [rows] = await db.query(sql.GET_ALL_BOMS);
  return rows;
}

/**
 * Get BOM details by ID
 */
export async function getBomByIdService(bomId: string) {
  const [rows] = await db.query(sql.GET_BOM_BY_ID, [bomId]);
  const result = rows as any[];
  return result[0] || null;
}

/**
 * Get products for a BOM with production plan information
 */
export async function getBomProductsService(bomId: string) {
  const [rows] = await db.query(sql.GET_BOM_PRODUCTS, [bomId]);
  return rows;
}

/**
 * Get product details by BOM product ID with production plan
 */
export async function getProductWithPlanByBomProductIdService(bomProductId: string) {
  const [rows] = await db.query(sql.GET_PRODUCT_WITH_PLAN_BY_BOM_PRODUCT_ID, [bomProductId]);
  const result = rows as any[];
  return result[0] || null;
}

/**
 * Get all steps for a product
 */
export async function getStepsByProductIdService(bomProductId: string) {
  const [rows] = await db.query(sql.GET_STEPS_BY_PRODUCT_ID, [bomProductId]);
  return rows;
}

/**
 * Get step with detailed information
 */
export async function getStepWithDetailsService(stepId: number) {
  const [stepRows] = await db.query(sql.GET_STEP_WITH_DETAILS, [stepId]);
  const stepResult = stepRows as any[];
  const step = stepResult[0] || null;
  
  if (!step) return null;
  
  // Get parameters for this step
  const [paramsRows] = await db.query(sql.GET_PARAMETERS_BY_STEP_ID, [stepId]);
  const parameters = paramsRows || [];
  
  // Get daily logs for this step
  const [logsRows] = await db.query(sql.GET_DAILY_LOGS_BY_STEP_ID, [stepId]);
  const dailyLogs = logsRows || [];
  
  return {
    ...step,
    parameters,
    dailyLogs
  };
}

/**
 * Get all parameters for a step
 */
export async function getParametersByStepIdService(stepId: number) {
  const [rows] = await db.query(sql.GET_PARAMETERS_BY_STEP_ID, [stepId]);
  return rows;
}

/**
 * Get all daily logs for a step
 */
export async function getDailyLogsByStepIdService(stepId: number) {
  const [rows] = await db.query(sql.GET_DAILY_LOGS_BY_STEP_ID, [stepId]);
  return rows;
}

/**
 * Create a daily log entry and update step status if completed
 */
export async function createDailyLogService(data: {
  step_id: number;
  log_date: string;
  daily_qty: number;
  remarks?: string;
}) {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    // Create the log entry
    const [result] = await conn.query(sql.CREATE_DAILY_LOG, [
      data.step_id,
      data.log_date,
      data.daily_qty,
      data.remarks || null
    ]);
    
    const insertId = (result as any).insertId;
    
    // Update step status based on completed quantity
    await conn.query(sql.UPDATE_STEP_STATUS_BY_QUANTITY, [
      data.step_id,
      data.step_id
    ]);
    
    // Get the step to find its plan ID
    const [stepRows] = await conn.query("SELECT plan_id FROM production_plan_step WHERE step_id = ?", [data.step_id]);
    const stepResult = stepRows as any[];
    if (stepResult.length === 0) {
      throw new Error("Step not found");
    }
    
    const planId = stepResult[0].plan_id;
    
    // Check and update plan completion status
    await conn.query(sql.CHECK_AND_UPDATE_PLAN_COMPLETION, [planId]);
    
    await conn.commit();
    
    // Get the newly created log with full details
    const [logRows] = await db.query(sql.GET_DAILY_LOG_BY_ID, [insertId]);
    const logResult = logRows as any[];
    
    return logResult[0] || null;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

/**
 * Update a daily log entry and recalculate completion status
 */
export async function updateDailyLogService(logId: number, data: {
  log_date: string;
  daily_qty: number;
  remarks?: string;
}) {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    // Get the log to find its step ID
    const [logRows] = await conn.query(sql.GET_DAILY_LOG_BY_ID, [logId]);
    const logResult = logRows as any[];
    if (logResult.length === 0) {
      throw new Error("Log not found");
    }
    
    const stepId = logResult[0].step_id;
    
    // Update the log
    await conn.query(sql.UPDATE_DAILY_LOG, [
      data.log_date,
      data.daily_qty,
      data.remarks || null,
      logId
    ]);
    
    // Update step status based on completed quantity
    await conn.query(sql.UPDATE_STEP_STATUS_BY_QUANTITY, [
      stepId,
      stepId
    ]);
    
    // Get the step to find its plan ID
    const [stepRows] = await conn.query("SELECT plan_id FROM production_plan_step WHERE step_id = ?", [stepId]);
    const stepResult = stepRows as any[];
    const planId = stepResult[0].plan_id;
    
    // Check and update plan completion status
    await conn.query(sql.CHECK_AND_UPDATE_PLAN_COMPLETION, [planId]);
    
    await conn.commit();
    
    // Get the updated log with full details
    const [updatedLogRows] = await db.query(sql.GET_DAILY_LOG_BY_ID, [logId]);
    const updatedLogResult = updatedLogRows as any[];
    
    return updatedLogResult[0] || null;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

/**
 * Delete a daily log entry and recalculate completion status
 */
export async function deleteDailyLogService(logId: number) {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    // Get the log to find its step ID before deleting
    const [logRows] = await conn.query(sql.GET_DAILY_LOG_BY_ID, [logId]);
    const logResult = logRows as any[];
    if (logResult.length === 0) {
      throw new Error("Log not found");
    }
    
    const stepId = logResult[0].step_id;
    
    // Delete the log
    await conn.query(sql.DELETE_DAILY_LOG, [logId]);
    
    // Update step status based on completed quantity
    await conn.query(sql.UPDATE_STEP_STATUS_BY_QUANTITY, [
      stepId,
      stepId
    ]);
    
    // Get the step to find its plan ID
    const [stepRows] = await conn.query("SELECT plan_id FROM production_plan_step WHERE step_id = ?", [stepId]);
    const stepResult = stepRows as any[];
    const planId = stepResult[0].plan_id;
    
    // Check and update plan completion status
    await conn.query(sql.CHECK_AND_UPDATE_PLAN_COMPLETION, [planId]);
    
    await conn.commit();
    
    return { deleted: true, logId };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

/**
 * Update parameter actual value
 */
export async function updateParameterActualValueService(parameterId: number, actualValue: string) {
  const [result] = await db.query(sql.UPDATE_PARAMETER_ACTUAL_VALUE, [
    actualValue,
    parameterId
  ]);
  
  // Get the updated parameter
  const [rows] = await db.query("SELECT * FROM production_step_parameter WHERE production_parameter_id = ?", [parameterId]);
  const paramResult = rows as any[];
  
  return paramResult[0] || null;
}

/**
 * Get step completion progress by date
 */
export async function getStepProgressByDateService(stepId: number) {
  const [rows] = await db.query(sql.GET_STEP_PROGRESS_BY_DATE, [stepId]);
  return rows;
}

/**
 * Get all uncompleted steps
 */
export async function getUncompletedStepsService() {
  const [rows] = await db.query(sql.GET_UNCOMPLETED_STEPS);
  return rows;
}

/**
 * Get production summary for dashboard
 */
export async function getProductionSummaryService() {
  const [rows] = await db.query(sql.GET_PRODUCTION_SUMMARY);
  const result = rows as any[];
  return result[0] || null;
}

/**
 * Get recent daily logs for activity feed
 */
export async function getRecentDailyLogsService() {
  const [rows] = await db.query(sql.GET_RECENT_DAILY_LOGS);
  return rows;
}

// Add these functions to the existing file

/**
 * Check if all steps are completed for a production plan
 */
export async function checkAllStepsCompletedService(planId: number) {
  const [rows] = await db.query(sql.CHECK_ALL_STEPS_COMPLETED, [planId]);
  const result = rows as any[];
  
  if (result.length === 0) {
    return { completed: false, total_steps: 0, completed_steps: 0 };
  }
  
  const { total_steps, completed_steps } = result[0];
  return {
    completed: total_steps > 0 && total_steps === completed_steps,
    total_steps,
    completed_steps
  };
}

/**
 * Get product details for inventory addition
 */
export async function getProductDetailsForInventoryService(planId: number) {
  const [rows] = await db.query(sql.GET_PRODUCT_DETAILS_FOR_INVENTORY, [planId]);
  const result = rows as any[];
  return result[0] || null;
}

/**
 * Mark production plan as closed and inventory added
 * Returns boolean indicating if inventory was actually added (false if already added before)
 */
export async function markPlanInventoryAddedService(planId: number) {
  const [result] = await db.query(sql.UPDATE_PLAN_INVENTORY_ADDED, [planId]);
  const affectedRows = (result as any).affectedRows || 0;
  
  // If no rows were affected, inventory was already added
  return affectedRows > 0;
}

/**
 * Get production plan details with completion status
 */
export async function getProductionPlanWithStatusService(planId: number) {
  // First get the plan details
  const [planRows] = await db.query(
    "SELECT * FROM production_plan WHERE plan_id = ?", 
    [planId]
  );
  const planResult = planRows as any[];
  const plan = planResult[0] || null;
  
  if (!plan) return null;
  
  // Then get completion status
  const completionStatus = await checkAllStepsCompletedService(planId);
  
  // Get product details
  const productDetails = await getProductDetailsForInventoryService(planId);
  
  return {
    ...plan,
    all_steps_completed: completionStatus.completed,
    total_steps: completionStatus.total_steps,
    completed_steps: completionStatus.completed_steps,
    product_details: productDetails
  };
}

export async function updateParameterCheckboxService(parameterId: number, checkBox: 'Yes' | 'No') {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    // Update the checkbox
    const [result] = await conn.query(sql.UPDATE_PARAMETER_CHECKBOX, [
      checkBox,
      parameterId
    ]);
    
    // Get the parameter to find its step
    const [paramRows] = await conn.query(
      "SELECT step_id FROM production_step_parameter WHERE production_parameter_id = ?", 
      [parameterId]
    );
    const paramResult = paramRows as any[];
    
    if (paramResult.length === 0) {
      throw new Error("Parameter not found");
    }
    
    const stepId = paramResult[0].step_id;
    
    // Update step status based on all checkboxes
    await conn.query(sql.UPDATE_STEP_STATUS_BY_CHECKBOX, [stepId, stepId, stepId]);
    
    // Get the step to find its plan ID
    const [stepRows] = await conn.query("SELECT plan_id FROM production_plan_step WHERE step_id = ?", [stepId]);
    const stepResult = stepRows as any[];
    const planId = stepResult[0].plan_id;
    
    // Check and update plan completion status
    await conn.query(sql.CHECK_AND_UPDATE_PLAN_COMPLETION, [planId]);
    
    await conn.commit();
    
    // Get the updated parameter
    const [rows] = await db.query(
      "SELECT * FROM production_step_parameter WHERE production_parameter_id = ?", 
      [parameterId]
    );
    const paramFinalResult = rows as any[];
    
    return paramFinalResult[0] || null;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}