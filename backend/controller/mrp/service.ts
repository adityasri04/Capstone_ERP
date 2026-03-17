import db from "../../utils/db";
import * as sql from "./sql";
import { v4 as uuidv4 } from 'uuid';

// Get all BOMs for MRP
export async function getAllBomsForMrpService() {
  const [rows] = await db.query(sql.GET_ALL_BOMS_FOR_MRP);
  return rows;
}

// Get products for a specific BOM for MRP
export async function getBomProductsForMrpService(bomId: string) {
  const [rows] = await db.query(sql.GET_BOM_PRODUCTS_FOR_MRP, [bomId]);
  return rows;
}

// Get components for a product with availability info
export async function getProductComponentsWithAvailabilityService(productItemId: number) {
  const [rows] = await db.query(sql.GET_PRODUCT_COMPONENTS_WITH_AVAILABILITY, [productItemId]);
  return rows;
}

// Get batch details for a component
export async function getComponentBatchesService(componentId: number, itemId: number) {
  // First get the component information to extract item name and item code
  const [componentRows] = await db.query(`
    SELECT 
      bpi.id,
      im.item_name,
      im.item_code
    FROM bom_product_items bpi
    LEFT JOIN item_master im ON bpi.rm_pm_item_id = im.item_id
    WHERE bpi.id = ?
  `, [componentId]) as [any[], any];
  
  if (componentRows.length === 0) {
    console.log(`No component found for componentId: ${componentId}`);
    return [];
  }
  
  const component = componentRows[0];
  const itemName = component.item_name;
  const itemCode = component.item_code;
  
  console.log(`Fetching batches for: itemName="${itemName}", itemCode="${itemCode}"`);
  
  // Now search inventory by item name and item code
  const [rows] = await db.query(sql.GET_COMPONENT_BATCHES, [itemName, itemCode]);
  
  console.log(`Found ${(rows as any[]).length} batches`);
  
  return rows;
}

// Check total available quantity for a raw material
export async function getTotalAvailableQuantityService(itemId: number) {
  // Get the item information
  const [itemRows] = await db.query(`
    SELECT 
      im.item_name,
      im.item_code
    FROM item_master im
    WHERE im.item_id = ?
  `, [itemId]) as [any[], any];
  
  if (itemRows.length === 0) {
    console.log(`No item found for itemId: ${itemId}`);
    return 0;
  }
  
  const item = itemRows[0];
  const itemName = item.item_name;
  const itemCode = item.item_code;
  
  console.log(`Calculating total available for: itemName="${itemName}", itemCode="${itemCode}"`);
  
  // Search inventory by item name and item code
  const [rows] = await db.query(sql.GET_TOTAL_AVAILABLE_QUANTITY, [itemName, itemCode]);
  const result = rows as any[];
  
  const totalAvailable = result[0]?.total_available_quantity || 0;
  console.log(`Total available quantity: ${totalAvailable}`);
  
  return totalAvailable;
}

// Save batch allocation
export async function saveBatchAllocationService(data: {
  batch_id?: string;
  bom_product_item_id: number;
  self_batch_no: string;
  allocated_qty: number;
  inventory_id: number;
}) {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    let actualBomProductItemId = data.bom_product_item_id;
    
    // Check if the bom_product_item_id exists
    const [checkRows] = await conn.query(`
      SELECT id FROM bom_product_items WHERE id = ?
    `, [data.bom_product_item_id]) as [any[], any];
    
    if (checkRows.length === 0) {
      // Try to find by item_master_id
      const [mappingRows] = await conn.query(`
        SELECT id FROM bom_product_items WHERE item_master_id = ?
      `, [data.bom_product_item_id]) as [any[], any];
      
      if (mappingRows.length > 0) {
        actualBomProductItemId = mappingRows[0].id;
        console.log(`Mapped item_master_id ${data.bom_product_item_id} to bom_product_item_id ${actualBomProductItemId}`);
      }
    }
    
    // Create batch allocation entry
    const batchId = uuidv4();
    await conn.query(sql.CREATE_BATCH_ALLOCATION, [
      batchId,
      actualBomProductItemId,
      data.self_batch_no,
      data.allocated_qty,
      data.inventory_id
    ]);
    
    console.log(`✅ Created batch allocation: ${batchId} - ${data.allocated_qty} units from inventory ${data.inventory_id}`);
    console.log(`⚠️  NOTE: Inventory used_quantity NOT updated. Will update when lock button is pressed.`);
    
    // Update component allocation status
    const [statusCheckRows] = await conn.query(sql.CHECK_COMPONENT_ALLOCATION_STATUS, [actualBomProductItemId]);
    const statusCheck = (statusCheckRows as any[])[0];
    
    let allocationStatus = 'Pending';
    if (statusCheck.total_allocated_quantity >= statusCheck.required_quantity) {
      allocationStatus = 'Allocated';
    } else if (statusCheck.total_allocated_quantity > 0) {
      allocationStatus = 'Partially Allocated';
    }
    
    await conn.query(sql.UPDATE_COMPONENT_ALLOCATION_STATUS, [
      allocationStatus,
      actualBomProductItemId
    ]);
    
    await conn.commit();
    
    return {
      batch_id: batchId,
      allocation_status: allocationStatus
    };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

// Delete a batch allocation
export async function deleteBatchAllocationService(batchId: string, componentId: number) {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    console.log(`Deleting batch allocation: batchId=${batchId}`);
    console.log(`⚠️  NOTE: Inventory used_quantity NOT affected by deletion. Only modified by lock button.`);
    
    // Delete the allocation record
    await conn.query(sql.DELETE_BATCH_ALLOCATION, [batchId]);
    
    // Update component allocation status
    const [statusCheckRows] = await conn.query(sql.CHECK_COMPONENT_ALLOCATION_STATUS, [componentId]);
    const statusCheck = (statusCheckRows as any[])[0];
    
    let allocationStatus = 'Pending';
    if (statusCheck.total_allocated_quantity >= statusCheck.required_quantity) {
      allocationStatus = 'Allocated';
    } else if (statusCheck.total_allocated_quantity > 0) {
      allocationStatus = 'Partially Allocated';
    }
    
    await conn.query(sql.UPDATE_COMPONENT_ALLOCATION_STATUS, [
      allocationStatus,
      componentId
    ]);
    
    await conn.commit();
    
    return {
      allocation_status: allocationStatus
    };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

// Get all batch allocations for a component
export async function getBatchAllocationsForComponentService(componentId: number) {
  const [rows] = await db.query(`
    SELECT 
      bpib.batch_id,
      bpib.bom_product_item_id,
      bpib.self_batch_no,
      bpib.allocated_qty,
      bpib.inventory_id,
      inv.supplier_name,
      inv.supplier_batch_no,
      inv.inward_date,
      inv.gross_quantity
    FROM bom_product_item_batches bpib
    JOIN inventory inv ON bpib.inventory_id = inv.id
    WHERE bpib.bom_product_item_id = ?
    ORDER BY inv.inward_date ASC, bpib.self_batch_no ASC
  `, [componentId]);
  
  return rows;
}

// Get MRP summary report
export async function getMrpSummaryReportService() {
  const [rows] = await db.query(sql.GET_MRP_SUMMARY_REPORT);
  return rows;
}

// Get inventory shortages
export async function getInventoryShortagesService() {
  const [rows] = await db.query(sql.GET_INVENTORY_SHORTAGES);
  return rows;
}

// Get BOM product item with allocation details
export async function getBomProductItemWithAllocationsService(itemId: number) {
  const conn = await db.getConnection();
  
  try {
    // Get item details
    const [itemRows] = await conn.query(`
      SELECT 
        bpi.id, 
        bpi.name, 
        bpi.quantitly_in_product as required_quantity,
        bpi.item_master_id, 
        bpi.rm_pm_item_id,
        bpi.allocated_status,
        im.item_name,
        im.item_code,
        im.unit_of_measurement
      FROM bom_product_items bpi
      LEFT JOIN item_master im ON bpi.rm_pm_item_id = im.item_id
      WHERE bpi.id = ?
    `, [itemId]);
    
    const item = (itemRows as any[])[0];
    if (!item) {
      return null;
    }
    
    // Get allocations for this item
    const [allocationsRows] = await conn.query(`
      SELECT 
        bpib.batch_id,
        bpib.self_batch_no,
        bpib.allocated_qty,
        bpib.inventory_id,
        inv.supplier_name,
        inv.supplier_batch_no,
        inv.inward_date,
        inv.gross_quantity
      FROM bom_product_item_batches bpib
      JOIN inventory inv ON bpib.inventory_id = inv.id
      WHERE bpib.bom_product_item_id = ?
    `, [itemId]);
    
    const allocations = allocationsRows as any[];
    
    // Calculate total allocated quantity
    let totalAllocatedQty = 0;
    for (const alloc of allocations) {
      totalAllocatedQty += alloc.allocated_qty;
    }
    
    return {
      ...item,
      allocations,
      total_allocated_qty: totalAllocatedQty
    };
  } finally {
    conn.release();
  }
}

// Get all allocations by BOM ID
export async function getAllocationsByBomIdService(bomId: string) {
  const [rows] = await db.query(`
    SELECT 
      b.bom_id,
      b.customer_name,
      b.company_name,
      bp.product_item_id,
      im.item_name as product_name,
      bpi.id as component_id,
      bpi.name as component_name,
      bpi.quantitly_in_product as required_quantity,
      im2.item_name as raw_material_name,
      im2.item_code as raw_material_code,
      bpi.allocated_status,
      COALESCE(SUM(bpib.allocated_qty), 0) as total_allocated_qty
    FROM bom b
    JOIN bom_products bp ON b.bom_id = bp.bom_id
    JOIN bom_product_items bpi ON bp.product_item_id = bpi.item_master_id
    JOIN item_master im ON bp.product_item_id = im.item_id
    JOIN item_master im2 ON bpi.rm_pm_item_id = im2.item_id
    LEFT JOIN bom_product_item_batches bpib ON bpi.id = bpib.bom_product_item_id
    WHERE b.bom_id = ?
    GROUP BY bpi.id
    ORDER BY im.item_name, im2.item_name
  `, [bomId]);
  
  return rows;
}

// Check allocation status for entire BOM
export async function checkBomAllocationStatusService(bomId: string) {
  const [rows] = await db.query(`
    SELECT 
      COUNT(CASE WHEN bpi.allocated_status = 'Allocated' THEN 1 END) as allocated_count,
      COUNT(CASE WHEN bpi.allocated_status = 'Partially Allocated' THEN 1 END) as partially_allocated_count,
      COUNT(CASE WHEN bpi.allocated_status = 'Pending' THEN 1 END) as pending_count,
      COUNT(bpi.id) as total_count
    FROM bom b
    JOIN bom_products bp ON b.bom_id = bp.bom_id
    JOIN bom_product_items bpi ON bp.product_item_id = bpi.item_master_id
    WHERE b.bom_id = ?
  `, [bomId]);
  
  const result = (rows as any[])[0];
  let status = 'Pending';
  
  if (result.allocated_count === result.total_count) {
    status = 'Allocated';
  } else if (result.allocated_count > 0 || result.partially_allocated_count > 0) {
    status = 'Partially Allocated';
  }
  
  return {
    status,
    allocated_count: result.allocated_count,
    partially_allocated_count: result.partially_allocated_count,
    pending_count: result.pending_count,
    total_count: result.total_count
  };
}

// Get detailed component information with batch allocations
export async function getComponentDetailsService(componentId: number) {
  const [rows] = await db.query(sql.GET_COMPONENT_DETAILS_WITH_BATCHES, [componentId]) as [any[], any];
  
  if (!rows || rows.length === 0) {
    return null;
  }

  // Group batch allocations by component
  const componentInfo: any = {
    id: rows[0].id,
    component_name: rows[0].component_name,
    required_quantity: rows[0].required_quantity,
    item_master_id: rows[0].item_master_id,
    rm_pm_item_id: rows[0].rm_pm_item_id,
    allocated_status: rows[0].allocated_status,
    raw_material_name: rows[0].raw_material_name,
    item_code: rows[0].item_code,
    unit_of_measurement: rows[0].unit_of_measurement,
    total_available_quantity: rows[0].total_available_quantity,
    total_allocated_quantity: rows[0].total_allocated_quantity,
    remaining_quantity: rows[0].total_available_quantity - rows[0].total_allocated_quantity,
    batch_allocations: []
  };

  // Process batch allocations and calculate accurate total
  let calculatedTotalAllocated = 0;
  rows.forEach(row => {
    if (row.batch_id) {
      componentInfo.batch_allocations.push({
        batch_id: row.batch_id,
        self_batch_no: row.self_batch_no,
        allocated_qty: row.allocated_qty,
        inventory_id: row.inventory_id,
        supplier_name: row.supplier_name,
        supplier_batch_no: row.supplier_batch_no,
        inward_date: row.inward_date,
        batch_gross_quantity: row.batch_gross_quantity,
        batch_used_quantity: row.batch_used_quantity,
        batch_disposed_quantity: row.batch_disposed_quantity,
        batch_recovery_quantity: row.batch_recovery_quantity
      });
      // Calculate total from actual allocations
      calculatedTotalAllocated += row.allocated_qty;
    }
  });

  // Update with calculated total to ensure math is correct
  componentInfo.total_allocated_quantity = calculatedTotalAllocated;
  componentInfo.remaining_quantity = componentInfo.total_available_quantity - calculatedTotalAllocated;

  // Debug logging to verify calculations
  console.log(`[Component ${componentId}] Math Verification:`);
  console.log(`- Available: ${componentInfo.total_available_quantity}`);
  console.log(`- Allocated (SQL): ${rows[0].total_allocated_quantity}`);
  console.log(`- Allocated (Calculated): ${calculatedTotalAllocated}`);
  console.log(`- Remaining: ${componentInfo.remaining_quantity}`);
  console.log(`- Batch Count: ${componentInfo.batch_allocations.length}`);

  return componentInfo;
}

// Add after existing functions:

// Lock allocations for a product
export async function lockProductAllocationsService(productItemId: number) {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    // Check if already locked
    const [lockCheckRows] = await conn.query(sql.CHECK_PRODUCT_LOCK_STATUS, [productItemId]);
    const lockStatus = (lockCheckRows as any[])[0];
    
    if (lockStatus && lockStatus.lock === 'Yes') {
      throw new Error('Product allocations are already locked');
    }
    
    // Get all allocations for this product
    const [allocationsRows] = await conn.query(sql.GET_PRODUCT_ALLOCATIONS_TO_LOCK, [productItemId]);
    const allocations = allocationsRows as any[];
    
    if (allocations.length === 0) {
      throw new Error('No allocations found to lock');
    }
    
    // Update used_quantity in inventory for each allocation
    for (const allocation of allocations) {
      await conn.query(sql.LOCK_BATCH_ALLOCATION, [
        allocation.allocated_qty,
        allocation.inventory_id
      ]);
      
      console.log(`Locked allocation: Inventory ${allocation.inventory_id} - Added ${allocation.allocated_qty} to used_quantity`);
    }
    
    // Update lock status in bom_products
    await conn.query(sql.UPDATE_PRODUCT_LOCK_STATUS, [productItemId]);
    
    await conn.commit();
    
    return {
      success: true,
      message: 'Product allocations locked successfully',
      locked_allocations: allocations.length
    };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

// Check if product is locked
export async function checkProductLockStatusService(productItemId: number) {
  const [rows] = await db.query(sql.CHECK_PRODUCT_LOCK_STATUS, [productItemId]);
  const result = (rows as any[])[0];
  return result ? result.lock === 'Yes' : false;
}

// Update existing batch allocation
export async function updateBatchAllocationService(batchId: string, componentId: number, newAllocatedQty: number) {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    // Get current allocation
    const [currentRows] = await conn.query(`
      SELECT allocated_qty, inventory_id 
      FROM bom_product_item_batches 
      WHERE batch_id = ?
    `, [batchId]);
    
    if ((currentRows as any[]).length === 0) {
      throw new Error('Batch allocation not found');
    }
    
    const currentAllocation = (currentRows as any[])[0];
    
    // Update allocation quantity
    await conn.query(sql.UPDATE_BATCH_ALLOCATION_QTY, [newAllocatedQty, batchId]);
    
    // Update component allocation status
    const [statusCheckRows] = await conn.query(sql.CHECK_COMPONENT_ALLOCATION_STATUS, [componentId]);
    const statusCheck = (statusCheckRows as any[])[0];
    
    let allocationStatus = 'Pending';
    if (statusCheck.total_allocated_quantity >= statusCheck.required_quantity) {
      allocationStatus = 'Allocated';
    } else if (statusCheck.total_allocated_quantity > 0) {
      allocationStatus = 'Partially Allocated';
    }
    
    await conn.query(sql.UPDATE_COMPONENT_ALLOCATION_STATUS, [allocationStatus, componentId]);
    
    await conn.commit();
    
    return {
      success: true,
      allocation_status: allocationStatus,
      old_quantity: currentAllocation.allocated_qty,
      new_quantity: newAllocatedQty
    };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

// Delete specific batch allocation (for edit functionality)
export async function deleteSpecificBatchAllocationService(batchId: string, componentId: number) {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    // Delete the specific allocation
    await conn.query(sql.DELETE_SPECIFIC_BATCH_ALLOCATION, [batchId, componentId]);
    
    // Update component allocation status
    const [statusCheckRows] = await conn.query(sql.CHECK_COMPONENT_ALLOCATION_STATUS, [componentId]);
    const statusCheck = (statusCheckRows as any[])[0];
    
    let allocationStatus = 'Pending';
    if (statusCheck.total_allocated_quantity >= statusCheck.required_quantity) {
      allocationStatus = 'Allocated';
    } else if (statusCheck.total_allocated_quantity > 0) {
      allocationStatus = 'Partially Allocated';
    }
    
    await conn.query(sql.UPDATE_COMPONENT_ALLOCATION_STATUS, [allocationStatus, componentId]);
    
    await conn.commit();
    
    return {
      success: true,
      allocation_status: allocationStatus
    };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}