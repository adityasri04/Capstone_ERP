import db from "../../utils/db";
import * as sql from "./sql";

/**
 * Get all BOMs for production planning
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
 * Get products for a BOM
 */
export async function getBomProductsService(bomId: string) {
  const [rows] = await db.query(sql.GET_BOM_PRODUCTS, [bomId]);
  return rows;
}

/**
 * Get product details by BOM product ID
 */
export async function getProductByBomProductIdService(bomProductId: string) {
  const [rows] = await db.query(sql.GET_PRODUCT_BY_BOM_PRODUCT_ID, [bomProductId]);
  const result = rows as any[];
  return result[0] || null;
}

/**
 * Check if a product already has a production plan
 */
export async function checkProductHasPlanService(bomProductId: string) {
  const [rows] = await db.query(sql.CHECK_PRODUCT_HAS_PLAN, [bomProductId]);
  const result = rows as any[];
  return result[0]?.plan_count > 0;
}

/**
 * Create a new production plan
 */
export async function createProductionPlanService(data: {
  bom_product_id: string;
  plan_name: string;
  production_completed?: 'Yes' | 'No';
}) {
  const [result] = await db.query(sql.CREATE_PRODUCTION_PLAN, [
    data.bom_product_id,
    data.plan_name,
    data.production_completed || 'No'
  ]);
  
  const insertId = (result as any).insertId;
  return getProductionPlanByIdService(insertId);
}

/**
 * Update a production plan
 */
export async function updateProductionPlanService(planId: number, data: {
  plan_name: string;
  production_completed?: 'Yes' | 'No';
}) {
  await db.query(sql.UPDATE_PRODUCTION_PLAN, [
    data.plan_name,
    data.production_completed || 'No',
    planId
  ]);
  
  return getProductionPlanByIdService(planId);
}

/**
 * Delete a production plan
 */
export async function deleteProductionPlanService(planId: number) {
  await db.query(sql.DELETE_PRODUCTION_PLAN, [planId]);
  return { deleted: true, planId };
}

/**
 * Get production plan by ID
 */
export async function getProductionPlanByIdService(planId: number) {
  const [rows] = await db.query(sql.GET_PRODUCTION_PLAN_BY_ID, [planId]);
  const result = rows as any[];
  return result[0] || null;
}

/**
 * Get all plans for a BOM product
 */
export async function getPlansByBomProductIdService(bomProductId: string) {
  const [rows] = await db.query(sql.GET_PLANS_BY_BOM_PRODUCT_ID, [bomProductId]);
  return rows;
}

/**
 * Create a production step
 */
export async function createProductionStepService(data: {
  plan_id: number;
  step_name: string;
  step_order: number;
  inhouse: 'Yes' | 'No';
  parameter_qty: number;
  uom: string;
  step_status?: 'pending' | 'completed';
  inhouse_location_area_operator_name?: string;
  inhouse_start_date?: string;
  inhouse_end_date?: string;
  wo_number?: string;
  mat_dispatch_date?: string;
  contractor_name?: string;
  mat_received_date?: string;
  wo_date?: string;
}) {
  const [result] = await db.query(sql.CREATE_PRODUCTION_STEP, [
    data.plan_id,
    data.step_name,
    data.step_order,
    data.inhouse,
    data.parameter_qty,
    data.uom,
    data.step_status || 'pending',
    data.inhouse_location_area_operator_name || null,
    data.inhouse_start_date || null,
    data.inhouse_end_date || null,
    data.wo_number || null,
    data.mat_dispatch_date || null,
    data.contractor_name || null,
    data.mat_received_date || null,
    data.wo_date || null
  ]);
  
  const insertId = (result as any).insertId;
  return getStepByIdService(insertId);
}

/**
 * Update a production step
 */
export async function updateProductionStepService(stepId: number, data: {
  step_name: string;
  step_order: number;
  inhouse: 'Yes' | 'No';
  parameter_qty: number;
  uom: string;
  step_status?: 'pending' | 'completed';
  inhouse_location_area_operator_name?: string;
  inhouse_start_date?: string;
  inhouse_end_date?: string;
  wo_number?: string;
  mat_dispatch_date?: string;
  contractor_name?: string;
  mat_received_date?: string;
  wo_date?: string;
}) {
  await db.query(sql.UPDATE_PRODUCTION_STEP, [
    data.step_name,
    data.step_order,
    data.inhouse,
    data.parameter_qty,
    data.uom,
    data.step_status || 'pending',
    data.inhouse_location_area_operator_name || null,
    data.inhouse_start_date || null,
    data.inhouse_end_date || null,
    data.wo_number || null,
    data.mat_dispatch_date || null,
    data.contractor_name || null,
    data.mat_received_date || null,
    data.wo_date || null,
    stepId
  ]);
  
  return getStepByIdService(stepId);
}

/**
 * Delete a production step
 */
export async function deleteProductionStepService(stepId: number) {
  await db.query(sql.DELETE_PRODUCTION_STEP, [stepId]);
  return { deleted: true, stepId };
}

/**
 * Get all steps for a production plan
 */
export async function getStepsByPlanIdService(planId: number) {
  const [rows] = await db.query(sql.GET_STEPS_BY_PLAN_ID, [planId]);
  return rows;
}

/**
 * Get step by ID
 */
export async function getStepByIdService(stepId: number) {
  const [rows] = await db.query(sql.GET_STEP_BY_ID, [stepId]);
  const result = rows as any[];
  return result[0] || null;
}

/**
 * Create a step parameter
 */
export async function createStepParameterService(data: {
  step_id: number;
  param_name: string;
  param_value: string;
  actual_value?: string;
  production_parameter_type: 'step' | 'stage_input' | 'stage_output';
  check_box?: 'Yes' | 'No';
}) {
  const [result] = await db.query(sql.CREATE_STEP_PARAMETER, [
    data.step_id,
    data.param_name,
    data.param_value,
    data.actual_value || null,
    data.production_parameter_type,
    data.check_box || 'No'
  ]);
  
  const insertId = (result as any).insertId;
  return getParameterByIdService(insertId);
}

/**
 * Update a step parameter
 */
export async function updateStepParameterService(parameterId: number, data: {
  param_name: string;
  param_value: string;
  actual_value?: string;
  production_parameter_type: 'step' | 'stage_input' | 'stage_output';
  check_box?: 'Yes' | 'No';
}) {
  await db.query(sql.UPDATE_STEP_PARAMETER, [
    data.param_name,
    data.param_value,
    data.actual_value || null,
    data.production_parameter_type,
    data.check_box || 'No',
    parameterId
  ]);
  
  return getParameterByIdService(parameterId);
}

/**
 * Delete a step parameter
 */
export async function deleteStepParameterService(parameterId: number) {
  await db.query(sql.DELETE_STEP_PARAMETER, [parameterId]);
  return { deleted: true, parameterId };
}

/**
 * Delete all parameters for a step
 */
export async function deleteAllStepParametersService(stepId: number) {
  await db.query(sql.DELETE_ALL_STEP_PARAMETERS, [stepId]);
  return { deleted: true, stepId };
}

/**
 * Get all parameters for a step
 */
export async function getParametersByStepIdService(stepId: number) {
  const [rows] = await db.query(sql.GET_PARAMETERS_BY_STEP_ID, [stepId]);
  return rows;
}

/**
 * Get parameter by ID
 */
export async function getParameterByIdService(parameterId: number) {
  const [rows] = await db.query(sql.GET_PARAMETER_BY_ID, [parameterId]);
  const result = rows as any[];
  return result[0] || null;
}

/**
 * Create a daily log entry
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
    
    // Check if this log entry completes the step
    const [qtyRows] = await conn.query(sql.GET_STEP_COMPLETED_QUANTITY, [data.step_id]);
    const qtyResult = qtyRows as any[];
    const completedQuantity = qtyResult[0].completed_quantity;
    
    // Get the step to check required quantity
    const [stepRows] = await conn.query(sql.GET_STEP_BY_ID, [data.step_id]);
    const stepResult = stepRows as any[];
    const step = stepResult[0];
    
    // Update step status if completed
    if (completedQuantity >= step.parameter_qty) {
      await conn.query(sql.UPDATE_STEP_STATUS, ['completed', data.step_id]);
      
      // Get plan ID from step
      const planId = step.plan_id;
      
      // Check and update plan completion
      await conn.query(sql.CHECK_AND_UPDATE_PLAN_COMPLETION, [planId]);
    }
    
    await conn.commit();
    
    return getDailyLogByIdService(insertId);
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

/**
 * Update a daily log entry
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
    const log = logResult[0];
    const stepId = log.step_id;
    
    // Update the log
    await conn.query(sql.UPDATE_DAILY_LOG, [
      data.log_date,
      data.daily_qty,
      data.remarks || null,
      logId
    ]);
    
    // Re-check completion status
    const [qtyRows] = await conn.query(sql.GET_STEP_COMPLETED_QUANTITY, [stepId]);
    const qtyResult = qtyRows as any[];
    const completedQuantity = qtyResult[0].completed_quantity;
    
    // Get the step to check required quantity
    const [stepRows] = await conn.query(sql.GET_STEP_BY_ID, [stepId]);
    const stepResult = stepRows as any[];
    const step = stepResult[0];
    
    // Update step status based on total qty
    const newStatus = completedQuantity >= step.parameter_qty ? 'completed' : 'pending';
    await conn.query(sql.UPDATE_STEP_STATUS, [newStatus, stepId]);
    
    // Check and update plan completion
    await conn.query(sql.CHECK_AND_UPDATE_PLAN_COMPLETION, [step.plan_id]);
    
    await conn.commit();
    
    return getDailyLogByIdService(logId);
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

/**
 * Delete a daily log entry
 */
export async function deleteDailyLogService(logId: number) {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    // Get the log to find its step ID before deleting
    const [logRows] = await conn.query(sql.GET_DAILY_LOG_BY_ID, [logId]);
    const logResult = logRows as any[];
    if (logResult.length === 0) {
      throw new Error('Log not found');
    }
    
    const log = logResult[0];
    const stepId = log.step_id;
    
    // Delete the log
    await conn.query(sql.DELETE_DAILY_LOG, [logId]);
    
    // Re-check completion status
    const [qtyRows] = await conn.query(sql.GET_STEP_COMPLETED_QUANTITY, [stepId]);
    const qtyResult = qtyRows as any[];
    const completedQuantity = qtyResult[0].completed_quantity;
    
    // Get the step to check required quantity
    const [stepRows] = await conn.query(sql.GET_STEP_BY_ID, [stepId]);
    const stepResult = stepRows as any[];
    const step = stepResult[0];
    
    // Update step status based on total qty
    const newStatus = completedQuantity >= step.parameter_qty ? 'completed' : 'pending';
    await conn.query(sql.UPDATE_STEP_STATUS, [newStatus, stepId]);
    
    // Check and update plan completion
    await conn.query(sql.CHECK_AND_UPDATE_PLAN_COMPLETION, [step.plan_id]);
    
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
 * Get all daily logs for a step
 */
export async function getDailyLogsByStepIdService(stepId: number) {
  const [rows] = await db.query(sql.GET_DAILY_LOGS_BY_STEP_ID, [stepId]);
  return rows;
}

/**
 * Get daily log by ID
 */
export async function getDailyLogByIdService(logId: number) {
  const [rows] = await db.query(sql.GET_DAILY_LOG_BY_ID, [logId]);
  const result = rows as any[];
  return result[0] || null;
}

// /**
//  * Get full production plan with steps, parameters, and daily logs
//  * This returns a structured object with nested data
//  */
// export async function getFullPlanService(planId: number) {
//   // First get basic plan info
//   const plan = await getProductionPlanByIdService(planId);
//   if (!plan) return null;
  
//   // Get all steps
//   const steps = await getStepsByPlanIdService(planId);
  
//   // For each step, get parameters and daily logs
//   const stepsWithDetails = await Promise.all((steps as any[]).map(async (step) => {
//     const parameters = await getParametersByStepIdService(step.step_id);
//     const dailyLogs = await getDailyLogsByStepIdService(step.step_id);
    
//     // Calculate completed quantity
//     let completedQty = 0;
//     for (const log of dailyLogs as any[]) {
//       completedQty += log.daily_qty;
//     }
    
//     return {
//       ...step,
//       parameters,
//       daily_logs: dailyLogs,
//       completed_qty: completedQty
//     };
//   }));
  
//   return {
//     ...plan,
//     steps: stepsWithDetails
//   };
// }

/**
 * Get steps with completion information
 */
export async function getStepsWithCompletionService(planId: number) {
  const [rows] = await db.query(sql.GET_STEPS_WITH_COMPLETION, [planId]);
  return rows;
}

/**
 * Get summary of all plans with completion status
 */
export async function getPlansSummaryService() {
  const [rows] = await db.query(sql.GET_PLANS_SUMMARY);
  return rows;
}

/**
 * Get recent plans with their statuses
 */
export async function getRecentPlansService() {
  const [rows] = await db.query(sql.GET_RECENT_PLANS);
  return rows;
}

/**
 * Update step status
 */
export async function updateStepStatusService(stepId: number, status: 'pending' | 'completed') {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    // Update the step status
    await conn.query(sql.UPDATE_STEP_STATUS, [status, stepId]);
    
    // Get the step to find its plan ID
    const [stepRows] = await conn.query(sql.GET_STEP_BY_ID, [stepId]);
    const stepResult = stepRows as any[];
    const planId = stepResult[0].plan_id;
    
    // Check and update plan completion
    await conn.query(sql.CHECK_AND_UPDATE_PLAN_COMPLETION, [planId]);
    
    await conn.commit();
    
    return getStepByIdService(stepId);
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

/**
 * Create or update a full production plan with steps and parameters
 * This allows for creating/updating an entire plan structure at once
 */
export async function saveFullPlanService(data: {
  plan_id?: number;
  bom_product_id: string;
  plan_name: string;
  production_completed?: 'Yes' | 'No';
  steps: Array<{
    step_id?: number;
    step_name: string;
    step_order: number;
    inhouse: 'Yes' | 'No';
    parameter_qty: number;
    uom: string;
    step_status?: 'pending' | 'completed';
    inhouse_location_area_operator_name?: string;
    inhouse_start_date?: string;
    inhouse_end_date?: string;
    wo_number?: string;
    mat_dispatch_date?: string;
    contractor_name?: string;
    mat_received_date?: string;
    wo_date?: string;
    parameters?: Array<{
      production_parameter_id?: number;
      param_name: string;
      param_value: string;
      actual_value?: string;
      production_parameter_type: 'step' | 'stage_input' | 'stage_output';
      check_box?: 'Yes' | 'No';
    }>;
  }>;
}) {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    // Create or update the plan
    let planId = data.plan_id;
    
    if (planId) {
      // Update existing plan
      await conn.query(sql.UPDATE_PRODUCTION_PLAN, [
        data.plan_name,
        data.production_completed || 'No',
        planId
      ]);
    } else {
      // Create new plan
      const [result] = await conn.query(sql.CREATE_PRODUCTION_PLAN, [
        data.bom_product_id,
        data.plan_name,
        data.production_completed || 'No'
      ]);
      planId = (result as any).insertId;
    }
    
    // Handle steps
    if (data.steps && data.steps.length > 0) {
      // Get existing steps if updating
      let existingStepIds: number[] = [];
      if (planId) {
        const [stepsResult] = await conn.query(`
          SELECT step_id FROM production_plan_step WHERE plan_id = ?
        `, [planId]);
        existingStepIds = (stepsResult as any[]).map(s => s.step_id);
      }
      
      // Process each step
      for (const step of data.steps) {
        let stepId = step.step_id;
        
        if (stepId && existingStepIds.includes(stepId)) {
          // Update existing step
          await conn.query(sql.UPDATE_PRODUCTION_STEP, [
            step.step_name,
            step.step_order,
            step.inhouse,
            step.parameter_qty,
            step.uom,
            step.step_status || 'pending',
            step.inhouse_location_area_operator_name || null,
            step.inhouse_start_date || null,
            step.inhouse_end_date || null,
            step.wo_number || null,
            step.mat_dispatch_date || null,
            step.contractor_name || null,
            step.mat_received_date || null,
            step.wo_date || null,
            stepId
          ]);
          
          // Remove from existingStepIds list
          existingStepIds = existingStepIds.filter(id => id !== stepId);
        } else {
          // Create new step
          const [stepResult] = await conn.query(sql.CREATE_PRODUCTION_STEP, [
            planId,
            step.step_name,
            step.step_order,
            step.inhouse,
            step.parameter_qty,
            step.uom,
            step.step_status || 'pending',
            step.inhouse_location_area_operator_name || null,
            step.inhouse_start_date || null,
            step.inhouse_end_date || null,
            step.wo_number || null,
            step.mat_dispatch_date || null,
            step.contractor_name || null,
            step.mat_received_date || null,
            step.wo_date || null
          ]);
          stepId = (stepResult as any).insertId;
        }
        
        // Handle parameters for this step
        if (step.parameters && step.parameters.length > 0) {
          // Delete existing parameters for simplicity
          await conn.query(sql.DELETE_ALL_STEP_PARAMETERS, [stepId]);
          
          // Add new parameters
          for (const param of step.parameters) {
            await conn.query(sql.CREATE_STEP_PARAMETER, [
              stepId,
              param.param_name,
              param.param_value,
              param.actual_value || null,
              param.production_parameter_type,
              param.check_box || 'No'
            ]);
          }
        }
      }
      
      // Delete steps that were not included in the update
      for (const oldStepId of existingStepIds) {
        await conn.query(sql.DELETE_PRODUCTION_STEP, [oldStepId]);
      }
    }
    
    await conn.commit();
    
    // Get the full plan with all data
    if (typeof planId !== "number") {
      throw new Error("planId is undefined after save operation");
    }
    return getFullPlanService(planId);
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

/**
 * Get all item master items for search
 */
export async function getAllItemMasterItemsService() {
  const [rows] = await db.query(sql.GET_ALL_ITEM_MASTER_ITEMS);
  return rows;
}

/**
 * Create a step item
 */
export async function createStepItemService(data: {
  step_id: number;
  item_name: string;
  item_type: 'stage_input' | 'stage_output';
}) {
  const [result] = await db.query(sql.CREATE_STEP_ITEM, [
    data.step_id,
    data.item_name,
    data.item_type
  ]);
  
  const insertId = (result as any).insertId;
  return getStepItemByIdService(insertId);
}

/**
 * Get step item by ID
 */
export async function getStepItemByIdService(itemId: number) {
  const [rows] = await db.query(`
    SELECT * FROM production_plan_step_items_list WHERE item_id = ?
  `, [itemId]);
  
  const result = rows as any[];
  return result[0] || null;
}

/**
 * Get all items for a step
 */
export async function getStepItemsByStepIdService(stepId: number) {
  const [rows] = await db.query(sql.GET_STEP_ITEMS_BY_STEP_ID, [stepId]);
  return rows;
}

/**
 * Delete a step item
 */
export async function deleteStepItemService(itemId: number) {
  await db.query(sql.DELETE_STEP_ITEM, [itemId]);
  return { deleted: true, itemId };
}

/**
 * Delete all items for a step
 */
export async function deleteAllStepItemsService(stepId: number) {
  await db.query(sql.DELETE_ALL_STEP_ITEMS, [stepId]);
  return { deleted: true, stepId };
}

// Update the getFullPlanService to include items
export async function getFullPlanService(planId: number) {
  // First get basic plan info
  const plan = await getProductionPlanByIdService(planId);
  if (!plan) return null;
  
  // Get all steps
  const steps = await getStepsByPlanIdService(planId);
  
  // For each step, get parameters, items, and daily logs
  const stepsWithDetails = await Promise.all((steps as any[]).map(async (step) => {
    const parameters = await getParametersByStepIdService(step.step_id);
    const items = await getStepItemsByStepIdService(step.step_id);
    const dailyLogs = await getDailyLogsByStepIdService(step.step_id);
    
    // Calculate completed quantity
    let completedQty = 0;
    for (const log of dailyLogs as any[]) {
      completedQty += log.daily_qty;
    }
    
    return {
      ...step,
      parameters,
      items, // Add items to the response
      daily_logs: dailyLogs,
      completed_qty: completedQty
    };
  }));
  
  return {
    ...plan,
    steps: stepsWithDetails
  };
}