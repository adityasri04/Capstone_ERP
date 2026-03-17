import * as sql from './sql';
import db from '../../utils/db';
import { v4 as uuidv4 } from 'uuid';
import { 
  WorkOrder, 
  CreateWorkOrderData, 
  UpdateWorkOrderData, 
  WorkOrderService, 
  CreateWorkOrderServiceData, 
  UpdateWorkOrderServiceData,
  WorkOrderGRN,
  CreateWorkOrderGRNData,
  UpdateWorkOrderGRNData,
  WorkOrderGRNItem,
  CreateWorkOrderGRNItemData,
  UpdateWorkOrderGRNItemData
} from '../../types/workorder';

// Work Order CRUD Services

/**
 * Get all work orders
 */
export async function getAllWorkOrdersService() {
  const [rows] = await db.query(sql.GET_ALL_WORK_ORDERS);
  return rows;
}

/**
 * Get work order by ID
 */
export async function getWorkOrderByIdService(woId: number) {
  const [rows] = await db.query(sql.GET_WORK_ORDER_BY_ID, [woId]);
  const result = rows as any[];
  return result.length ? result[0] : null;
}

/**
 * Get work order by number
 */
export async function getWorkOrderByNumberService(woNumber: string) {
  const [rows] = await db.query(sql.GET_WORK_ORDER_BY_NUMBER, [woNumber]);
  const result = rows as any[];
  return result.length ? result[0] : null;
}

/**
 * Get work order with full details
 */
export async function getWorkOrderFullDetailsService(woId: number) {
  // Get the basic work order info with step and plan details
  const [rows] = await db.query(sql.GET_WORK_ORDER_FULL_DETAILS, [woId]);
  const result = rows as any[];
  if (!result.length) return null;

  const workOrder = result[0];
  const stepId = workOrder.step_id;

  // Get services for this work order
  workOrder.services = await getServicesByWorkOrderNumberService(workOrder.wo_number);
  
  // Get GRNs for this work order
  workOrder.grns = await getGrnsByWorkOrderIdService(woId);
  
  // If there's a step ID, get step items and parameters
  if (stepId) {
    // Get step items
    workOrder.step_items = await getStepItemsByStepIdService(stepId);
    
    // Get step parameters
    workOrder.step_parameters = await getStepParametersByStepIdService(stepId);
  }
  
  return workOrder;
}

/**
 * Update an existing work order
 */
export async function updateWorkOrderService(woId: number, data: UpdateWorkOrderData): Promise<WorkOrder> {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();
    
    // Get existing work order to preserve fields not included in update
    const existingWorkOrder = await getWorkOrderByIdService(woId);
    if (!existingWorkOrder) {
      throw new Error(`Work order with ID ${woId} not found`);
    }
    
    await connection.query(sql.UPDATE_WORK_ORDER, [
      data.contractor_id || existingWorkOrder.contractor_id,
      data.contractor_name || existingWorkOrder.contractor_name,
      data.address !== undefined ? data.address : existingWorkOrder.address,
      data.email !== undefined ? data.email : existingWorkOrder.email,
      data.gstin !== undefined ? data.gstin : existingWorkOrder.gstin,
      data.wo_date || existingWorkOrder.wo_date,
      data.sales_order_number !== undefined ? data.sales_order_number : existingWorkOrder.sales_order_number,
      data.price_basis !== undefined ? data.price_basis : existingWorkOrder.price_basis,
      data.start_date !== undefined ? data.start_date : existingWorkOrder.start_date,
      data.end_date !== undefined ? data.end_date : existingWorkOrder.end_date,
      data.plan_id !== undefined ? data.plan_id : existingWorkOrder.plan_id,
      data.delivery_schedule !== undefined ? data.delivery_schedule : existingWorkOrder.delivery_schedule,
      data.payment_terms !== undefined ? data.payment_terms : existingWorkOrder.payment_terms,
      data.transportation !== undefined ? data.transportation : existingWorkOrder.transportation,
      data.status || existingWorkOrder.status,
      data.shipping_name !== undefined ? data.shipping_name : existingWorkOrder.shipping_name,
      data.shipping_address !== undefined ? data.shipping_address : existingWorkOrder.shipping_address,
      data.shipping_contact_no !== undefined ? data.shipping_contact_no : existingWorkOrder.shipping_contact_no,
      data.shipping_email !== undefined ? data.shipping_email : existingWorkOrder.shipping_email,
      data.gst !== undefined ? data.gst : existingWorkOrder.gst,
      woId
    ]);
    
    await connection.commit();
    
    return await getWorkOrderByIdService(woId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Delete a work order
 */
export async function deleteWorkOrderService(woId: number) {
  await db.query(sql.DELETE_WORK_ORDER, [woId]);
  return { deleted: true, woId };
}

/**
 * Update work order status
 */
export async function updateWorkOrderStatusService(woId: number, status: 'Open' | 'Close') {
  await db.query(sql.UPDATE_WORK_ORDER_STATUS, [status, woId]);
  return await getWorkOrderByIdService(woId);
}

/**
 * Update work order total from services
 */
export async function updateWorkOrderTotalService(woNumber: string) {
  await db.query(sql.UPDATE_WORK_ORDER_TOTAL, [woNumber]);
  return await getWorkOrderByNumberService(woNumber);
}

// Contractor related services



/**
 * Get contractor by ID
 */
export async function getContractorByIdService(contractorId: number) {
  const [rows] = await db.query(sql.GET_CONTRACTOR_BY_ID, [contractorId]);
  const result = rows as any[];
  return result.length ? result[0] : null;
}

// Production Plan Step related services

/**
 * Get available work order numbers from production plan steps
 */
export async function getAvailableWoNumbersService() {
  const [rows] = await db.query(sql.GET_AVAILABLE_WO_NUMBERS);
  return rows;
}

/**
 * Get step by work order number
 */
export async function getStepByWoNumberService(woNumber: string) {
  const [rows] = await db.query(sql.GET_STEP_BY_WO_NUMBER, [woNumber]);
  const result = rows as any[];
  return result.length ? result[0] : null;
}

/**
 * Get step items by step ID
 */
export async function getStepItemsByStepIdService(stepId: number) {
  const [rows] = await db.query(sql.GET_STEP_ITEMS_BY_STEP_ID, [stepId]);
  return rows;
}

/**
 * Get step parameters by step ID
 */
export async function getStepParametersByStepIdService(stepId: number) {
  const [rows] = await db.query(sql.GET_STEP_PARAMETERS_BY_STEP_ID, [stepId]);
  return rows;
}

// Work Order Services CRUD

/**
 * Get services by work order number
 */
export async function getServicesByWorkOrderNumberService(woNumber: string): Promise<WorkOrderService[]> {
  const [rows] = await db.query(sql.GET_SERVICES_BY_WO_NUMBER, [woNumber]);
  return rows as WorkOrderService[];
}

/**
 * Get service by ID
 */
export async function getServiceByIdService(serviceId: number): Promise<WorkOrderService | null> {
  const [rows] = await db.query(sql.GET_SERVICE_BY_ID, [serviceId]);
  const result = rows as WorkOrderService[];
  return result.length ? result[0] : null;
}

/**
 * Create a new service
 */
export async function createServiceService(data: CreateWorkOrderServiceData): Promise<WorkOrderService> {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const [result] = await connection.query(sql.CREATE_SERVICE, [
      data.service_code,
      data.service_name,
      data.qty,
      data.unit_price,
      data.wo_number
    ]);
    
    const insertId = (result as any).insertId;
    
    // Update the work order total
    await connection.query(sql.UPDATE_WORK_ORDER_TOTAL, [data.wo_number]);
    
    await connection.commit();
    
    const service = await getServiceByIdService(insertId);
    if (!service) {
      throw new Error(`Service with ID ${insertId} not found after creation`);
    }
    return service;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Update an existing service
 */
export async function updateServiceService(serviceId: number, data: UpdateWorkOrderServiceData): Promise<WorkOrderService> {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();
    
    // Get existing service to preserve fields not included in update and get wo_number
    const existingService = await getServiceByIdService(serviceId);
    if (!existingService) {
      throw new Error(`Service with ID ${serviceId} not found`);
    }
    
    await connection.query(sql.UPDATE_SERVICE, [
      data.service_code || existingService.service_code,
      data.service_name || existingService.service_name,
      data.qty !== undefined ? data.qty : existingService.qty,
      data.unit_price !== undefined ? data.unit_price : existingService.unit_price,
      serviceId
    ]);
    
    // Update the work order total
    await connection.query(sql.UPDATE_WORK_ORDER_TOTAL, [existingService.wo_number]);
    
    await connection.commit();
    
    const updatedService = await getServiceByIdService(serviceId);
    if (!updatedService) {
      throw new Error(`Service with ID ${serviceId} not found after update`);
    }
    return updatedService;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Delete a service
 */
export async function deleteServiceService(serviceId: number) {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();
    
    // Get existing service to get the wo_number
    const existingService = await getServiceByIdService(serviceId);
    if (!existingService) {
      throw new Error(`Service with ID ${serviceId} not found`);
    }
    
    await connection.query(sql.DELETE_SERVICE, [serviceId]);
    
    // Update the work order total
    await connection.query(sql.UPDATE_WORK_ORDER_TOTAL, [existingService.wo_number]);
    
    await connection.commit();
    
    return { deleted: true, serviceId };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Work Order GRN CRUD

/**
 * Get next GRN number with year prefix
 */
export async function getNextGrnNumberService(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const [rows] = await db.query(sql.GET_NEXT_WO_GRN_NUMBER, [`${currentYear}`]);
  const result = rows as any[];
  const nextNumber = result[0].next_number;
  return `WO-GRN-${currentYear}-${nextNumber.toString().padStart(4, '0')}`;
}

/**
 * Get GRN by ID
 */
export async function getGrnByIdService(grnId: string): Promise<WorkOrderGRN | null> {
  const [rows] = await db.query(sql.GET_GRN_BY_ID, [grnId]);
  const result = rows as WorkOrderGRN[];
  
  if (!result.length) return null;
  
  const grn = result[0];
  
  // Get GRN items
  const items = await getGrnItemsByGrnIdService(grnId);
  
  return { ...grn, items };
}

/**
 * Get GRNs by work order ID
 */
export async function getGrnsByWorkOrderIdService(woId: number): Promise<WorkOrderGRN[]> {
  const [rows] = await db.query(sql.GET_GRNS_BY_WO_ID, [woId]);
  const grns = rows as WorkOrderGRN[];
  
  // For each GRN, get its items
  for (const grn of grns) {
    grn.items = await getGrnItemsByGrnIdService(grn.grn_id);
  }
  
  return grns;
}

/**
 * Get GRNs by work order number
 */
export async function getGrnsByWorkOrderNumberService(woNumber: string): Promise<WorkOrderGRN[]> {
  const [rows] = await db.query(sql.GET_GRNS_BY_WO_NUMBER, [woNumber]);
  const grns = rows as WorkOrderGRN[];
  
  // For each GRN, get its items
  for (const grn of grns) {
    grn.items = await getGrnItemsByGrnIdService(grn.grn_id);
  }
  
  return grns;
}


/**
 * Delete a GRN
 */
export async function deleteGrnService(grnId: string) {
  // This will cascade delete all GRN items due to foreign key constraint
  await db.query(sql.DELETE_WORK_ORDER_GRN, [grnId]);
  return { deleted: true, grnId };
}

// GRN Items CRUD

/**
 * Get GRN items by GRN ID
 */
export async function getGrnItemsByGrnIdService(grnId: string): Promise<WorkOrderGRNItem[]> {
  const [rows] = await db.query(sql.GET_GRN_ITEMS_BY_GRN_ID, [grnId]);
  return rows as WorkOrderGRNItem[];
}

/**
 * Create a new GRN item
 */
export async function createGrnItemService(data: CreateWorkOrderGRNItemData): Promise<WorkOrderGRNItem> {
  const [result] = await db.query(sql.CREATE_GRN_ITEM, [
    data.grn_id,
    data.item_name,
    data.ordered_qty || 0,
    data.received_qty || 0,
    data.accepted_qty || 0
  ]);
  
  const insertId = (result as any).insertId;
  
  const [rows] = await db.query(`SELECT * FROM work_order_grn_items WHERE item_id = ?`, [insertId]);
  const items = rows as WorkOrderGRNItem[];
  return items[0];
}

/**
 * Update an existing GRN item
 */
export async function updateGrnItemService(itemId: number, data: UpdateWorkOrderGRNItemData): Promise<WorkOrderGRNItem> {
  // Get existing item to preserve fields not included in update
  const [existingRows] = await db.query(`SELECT * FROM work_order_grn_items WHERE item_id = ?`, [itemId]);
  const existingItems = existingRows as WorkOrderGRNItem[];
  
  if (!existingItems.length) {
    throw new Error(`GRN item with ID ${itemId} not found`);
  }
  
  const existingItem = existingItems[0];
  
  await db.query(sql.UPDATE_GRN_ITEM, [
    data.ordered_qty !== undefined ? data.ordered_qty : existingItem.ordered_qty,
    data.received_qty !== undefined ? data.received_qty : existingItem.received_qty,
    data.accepted_qty !== undefined ? data.accepted_qty : existingItem.accepted_qty,
    itemId
  ]);
  
  const [rows] = await db.query(`SELECT * FROM work_order_grn_items WHERE item_id = ?`, [itemId]);
  const items = rows as WorkOrderGRNItem[];
  return items[0];
}

/**
 * Delete a GRN item
 */
export async function deleteGrnItemService(itemId: number) {
  await db.query(sql.DELETE_GRN_ITEM, [itemId]);
  return { deleted: true, itemId };
}

/**
 * Get all contractors
 */
export async function getAllContractorsService() {
  try {
    const [rows] = await db.query(sql.GET_ALL_CONTRACTORS);
    return rows || [];
  } catch (error) {
    console.error('Database error in getAllContractorsService:', error);
    throw new Error('Failed to fetch contractors');
  }
}

/**
 * Create a new work order
 */
export async function createWorkOrderService(data: CreateWorkOrderData): Promise<WorkOrder> {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();
    
    // Ensure contractor_id is properly handled
    const contractorId = data.contractor_id;
    
    const [result] = await connection.query(sql.CREATE_WORK_ORDER, [
      contractorId,
      data.contractor_name,
      data.address || null,
      data.email || null,
      data.gstin || null,
      data.wo_number,
      data.wo_date,
      data.sales_order_number || null,
      data.price_basis || null,
      data.start_date || null,
      data.end_date || null,
      data.plan_id || null,
      data.delivery_schedule || null,
      data.payment_terms || null,
      data.transportation || null,
      data.status || 'Open',
      data.shipping_name || null,
      data.shipping_address || null,
      data.shipping_contact_no || null,
      data.shipping_email || null,
      data.gst || 0
    ]);
    
    const insertId = (result as any).insertId;
    
    await connection.commit();
    
    return await getWorkOrderByIdService(insertId);
  } catch (error) {
    await connection.rollback();
    console.error('Error in createWorkOrderService:', error);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Create a new GRN with items
 */
export async function createGrnService(data: CreateWorkOrderGRNData): Promise<WorkOrderGRN> {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();
    
    // Generate UUID for GRN ID
    const grnId = uuidv4();
    
    // Generate GRN number if not provided
    let grnNumber = data.grn_number;
    if (!grnNumber) {
      grnNumber = await getNextGrnNumberService();
    }
    
    // Insert GRN
    await connection.query(sql.CREATE_WORK_ORDER_GRN, [
      grnId,
      data.wo_id,
      data.wo_number,
      grnNumber,
      data.grn_date,
      data.remarks || null,
      data.status || 'Accepted'
    ]);
    
    // Insert GRN items
    if (Array.isArray(data.items) && data.items.length > 0) {
      for (const item of data.items) {
        await connection.query(sql.CREATE_GRN_ITEM, [
          grnId,
          item.item_name,
          item.ordered_qty || 0,
          item.received_qty || 0,
          item.accepted_qty || 0
        ]);
      }
    }
    
    // If GRN status is accepted, check if work order should be closed
    if (data.status === 'Accepted') {
  // Update the work order status directly if needed
  await connection.query(sql.UPDATE_WORK_ORDER_STATUS, ['Close', data.wo_id]);
}
    
    await connection.commit();
    
    const grn = await getGrnByIdService(grnId);
    if (!grn) {
      throw new Error(`GRN with ID ${grnId} not found after creation`);
    }
    return grn;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Update an existing GRN including its items
 */
export async function updateGrnService(grnId: string, data: UpdateWorkOrderGRNData): Promise<WorkOrderGRN> {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();
    
    // Get existing GRN to preserve fields not included in update
    const existingGrn = await getGrnByIdService(grnId);
    if (!existingGrn) {
      throw new Error(`GRN with ID ${grnId} not found`);
    }
    
    // Update GRN
    await connection.query(sql.UPDATE_WORK_ORDER_GRN, [
      data.grn_date || existingGrn.grn_date,
      data.remarks !== undefined ? data.remarks : existingGrn.remarks,
      data.status || existingGrn.status,
      grnId
    ]);
    
    // Update GRN items if provided
    if (data.items && data.items.length > 0) {
      // Get existing items to determine which to update/create/delete
      const existingItems = await getGrnItemsByGrnIdService(grnId);
      const existingItemIds = existingItems.map(item => item.item_id);
      
      // Track which items we've processed
      const processedItemIds = new Set<number>();
      
      // Update or create items
      for (const item of data.items) {
        if (item.item_id && existingItemIds.includes(item.item_id)) {
          // Update existing item
          await connection.query(sql.UPDATE_GRN_ITEM, [
            item.ordered_qty || 0,
            item.received_qty || 0,
            item.accepted_qty || 0,
            item.item_id
          ]);
          processedItemIds.add(item.item_id);
        } else {
          // Create new item
          await connection.query(sql.CREATE_GRN_ITEM, [
            grnId,
            item.item_name,
            item.ordered_qty || 0,
            item.received_qty || 0,
            item.accepted_qty || 0
          ]);
        }
      }
      
      // Delete items that weren't in the update
      for (const existingItem of existingItems) {
        if (!processedItemIds.has(existingItem.item_id)) {
          await connection.query(sql.DELETE_GRN_ITEM, [existingItem.item_id]);
        }
      }
    }
    
    // If GRN status is accepted, check if work order should be closed
    if (data.status === 'Accepted') {
      const [rows] = await connection.query(sql.CHECK_IF_ALL_GRNS_ACCEPTED, [existingGrn.wo_id]);
      const result = rows as any[];
      
      if (result.length && result[0].total_grns > 0 && result[0].total_grns === result[0].accepted_grns) {
        await connection.query(sql.UPDATE_WORK_ORDER_STATUS, ['Close', existingGrn.wo_id]);
      }
    }
    
    await connection.commit();
    
    const grn = await getGrnByIdService(grnId);
    if (!grn) {
      throw new Error(`GRN with ID ${grnId} not found after update`);
    }
    return grn;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}