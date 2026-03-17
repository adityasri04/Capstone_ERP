import db from "../../utils/db";
import { CREATE_INWARD_STOCK } from "../inward/sql";
import {
  GET_INVENTORY,
  GET_BATCHES_FOR_ITEM,
  GET_BATCHES_FALLBACK,
  GET_AVAILABLE_ITEMS_FOR_USED,
  GET_AVAILABLE_ITEMS_FOR_DISPOSED,
  GET_PACKED_GOODS_USED,
  GET_PACKED_GOODS_INWARD,
  GET_INWARD_ENTRIES,
  GET_USED_ENTRIES,
  GET_INVENTORY_ENTRY_BY_ID,
  DELETE_INVENTORY_ENTRY,
  DELETE_INVENTORY_BY_BATCH,
  UPDATE_INVENTORY_ENTRY,
  GET_CLOSING_STOCK_DETAILED,
  GET_CLOSING_STOCK_LIST
} from "./sql";

// Types for better type safety
interface InventoryData {
  item_code?: string;
  name?: string;
  itemName?: string; // For frontend form compatibility
  purchase_rate?: number;
  mrp?: number;
  gst?: number;
  discount?: number;
  unit_of_measurement?: string;
  quantity?: number;
  used_qty?: number;
  gross_amount?: number;
  supplier_name?: string;
  inward_date?: string;
  inward_location?: string;
  supplier_batch_no?: string;
  self_batch_no?: string;
  conversion?: string;
  reason_to_dispose?: string;
  reason?: string; // For frontend form compatibility
  note?: string;
  customer_name?: string;
  approve_grn?: string;
  inventory_type_id?: number;
  item_type_id?: number;
}

interface InventoryFilters {
  item_type_id?: string;
  inventory_type_id?: string;
}

// Get inventory with optional filters
export async function getInventory(filters: InventoryFilters) {
  const { item_type_id, inventory_type_id } = filters;
  
  if (item_type_id && inventory_type_id) {
    const [rows] = await db.query(GET_INVENTORY, [item_type_id, item_type_id, inventory_type_id, inventory_type_id]);
    return rows;
  } else if (item_type_id) {
    const [rows] = await db.query(GET_INVENTORY, [item_type_id, item_type_id, null, null]);
    return rows;
  } else if (inventory_type_id) {
    const [rows] = await db.query(GET_INVENTORY, [null, null, inventory_type_id, inventory_type_id]);
    return rows;
  } else {
    const [rows] = await db.query("SELECT * FROM inventory");
    return rows;
  }
}

// Add inventory entry
export async function addInventory(data: InventoryData) {
  // Ensure all relevant fields are filled for Standard Goods Used
  if (data.item_type_id === 2 && data.inventory_type_id === 3) {
    if (!data.self_batch_no) data.self_batch_no = 'DEFAULT_BATCH';
    if (!data.inward_location) data.inward_location = 'Unknown';
    if (!data.inward_date) data.inward_date = new Date().toISOString().slice(0, 10);
    if (!data.name || data.name === "") data.name = data.item_code;
  }

  // Decide per-inventory-type quantity columns
  const inwardQty   = data.inventory_type_id === 4 ? (data.quantity || data.gross_amount || 0) : 0;
  const usedQty     = data.inventory_type_id === 3 ? (data.quantity || data.used_qty || 0) : 0;
  const disposedQty = data.inventory_type_id === 2 ? (data.quantity || 0) : 0;
  const recoveryQty = data.inventory_type_id === 5 ? (data.quantity || 0) : 0;

  // Map frontend fields to DB columns as per CREATE_INWARD_STOCK
  const values = [
    data.item_code || '',
    data.name,
    data.purchase_rate || 0,
    data.mrp || 0,
    data.gst || 0,
    data.discount || 0,
    data.unit_of_measurement || '',
    inwardQty,
    usedQty,
    disposedQty,
    recoveryQty,
    data.supplier_name || '',
    data.inward_date || new Date().toISOString().slice(0, 10),
    data.inward_location || '',
    data.supplier_batch_no || '',
    data.self_batch_no || '',
    data.conversion || '',
    data.reason_to_dispose || data.reason || '',
    data.note || '',
    data.customer_name || '',
    data.gross_amount || data.quantity || data.used_qty || 0,
    data.approve_grn || 'no',
    data.inventory_type_id || 4,
    data.item_type_id as any
  ];

  const [result] = await db.query(CREATE_INWARD_STOCK, values);
  return result;
}

// Get batches for a specific item
export async function getBatchesForItem(itemCode: string, itemTypeId: string) {
  console.log(`[Backend] getBatchesForItem called with itemCode: "${itemCode}", itemTypeId: "${itemTypeId}"`);
  
  // Get only self batch numbers that exist on either Inward (4) or Used (3) entries
  // Now searching by both item_code and name, but only returning self batch numbers
  let [rows] = await db.query(GET_BATCHES_FOR_ITEM, [itemCode, itemCode, itemTypeId]);
  console.log(`[Backend] Primary query result:`, rows);
  
  // Fallback: if none for the specific item_code, return all self batches for the item type
  if (!(rows as any[])?.length) {
    console.log(`[Backend] No results from primary query, trying fallback for itemTypeId: ${itemTypeId}`);
    const [fallbackRows] = await db.query(GET_BATCHES_FALLBACK, [itemTypeId]);
    rows = fallbackRows as any[];
  }
  
  const result = (rows as any[]).map((r: any) => r.self_batch_no);
  console.log(`[Backend] Final result (self batch numbers only):`, result);
  return result;
}

// Get available items for used (inward > used)
export async function getAvailableItemsForUsed(itemTypeId: string) {
  const [rows] = await db.query(GET_AVAILABLE_ITEMS_FOR_USED, [itemTypeId, itemTypeId]);
  return rows;
}

export async function getAvailableItemsForDisposed(itemTypeId: string) {
  const [rows] = await db.query(GET_AVAILABLE_ITEMS_FOR_DISPOSED, [itemTypeId]);
  return rows;
}

// Add used entry for any item type
export async function addUsedEntry(data: InventoryData, itemTypeId: string) {
  // Map frontend fields to DB columns; record used quantity in used_quantity column
  const values = [
    data.item_code || '',
    data.name,
    data.purchase_rate || 0,
    data.mrp || 0,
    data.gst || 0,
    data.discount || 0,
    data.unit_of_measurement || '',
    0, /* inward_quantity */
    data.quantity || data.used_qty || 0, /* used_quantity */
    0, /* disposed_quantity */
    0, /* recovery_quantity */
    data.supplier_name || '',
    data.inward_date || new Date().toISOString().slice(0, 10),
    data.inward_location || '',
    data.supplier_batch_no || '',
    data.self_batch_no || '',
    data.conversion || '',
    data.reason_to_dispose || '',
    data.note || '',
    data.customer_name || '',
    data.quantity || data.used_qty || 0,
    data.approve_grn || 'no',
    3, // inventory_type_id for Used Stock
    parseInt(itemTypeId) // item_type_id from params
  ];

  const [result] = await db.query(CREATE_INWARD_STOCK, values);
  return result;
}

// Add inward entry for any item type
export async function addInwardEntry(data: InventoryData, itemTypeId: string) {
  // Map frontend fields to DB columns; record inward quantity in inward_quantity column
  const values = [
    data.item_code || '',
    data.name,
    data.purchase_rate || 0,
    data.mrp || 0,
    data.gst || 0,
    data.discount || 0,
    data.unit_of_measurement || '',
    data.quantity || 0, /* inward_quantity */
    0, /* used_quantity */
    0, /* disposed_quantity */
    0, /* recovery_quantity */
    data.supplier_name || '',
    data.inward_date || new Date().toISOString().slice(0, 10),
    data.inward_location || '',
    data.supplier_batch_no || '',
    data.self_batch_no || '',
    data.conversion || '',
    data.reason_to_dispose || '',
    data.note || '',
    data.customer_name || '',
    data.quantity || 0,
    data.approve_grn || 'no',
    4, // inventory_type_id for Inward Stock
    parseInt(itemTypeId) // item_type_id from params
  ];

  const [result] = await db.query(CREATE_INWARD_STOCK, values);
  return result;
}

// Add inward entry with purchase order item usage tracking
export async function addInwardEntryWithPOUsage(data: InventoryData, itemTypeId: string, poItemData?: { poId: number; itemId: number }) {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();
    
    // Create the inward entry
    const result = await addInwardEntry(data, itemTypeId);
    
    // Update purchase order item usage if PO data is provided
    if (poItemData && poItemData.poId && poItemData.itemId) {
      const { updatePOItemUsage } = await import("../../utils/poItemUsage");
      
      try {
        await updatePOItemUsage(
          poItemData.poId, 
          poItemData.itemId, 
          parseFloat(String(data.quantity || 0)) || 0,
          data.item_code
        );
        console.log(`[Inventory] Updated PO usage for PO ${poItemData.poId}, Item ${poItemData.itemId}`);
      } catch (poError) {
        console.error(`[Inventory] Error updating PO usage:`, poError);
        // Don't fail the entire transaction for PO usage tracking
        // Log the error but continue
      }
    }
    
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Get inward entries for a specific item type
export async function getInwardEntries(itemTypeId: string) {
  const [rows] = await db.query(GET_INWARD_ENTRIES, [itemTypeId]);
  return rows;
}

// Get used entries for a specific item type
export async function getUsedEntries(itemTypeId: string) {
  const [rows] = await db.query(GET_USED_ENTRIES, [itemTypeId]);
  return rows;
}

// Get packed goods used entries
export async function getPackedGoodsUsed() {
  const [rows] = await db.query(GET_PACKED_GOODS_USED);
  return rows;
}

// Get packed goods inward entries
export async function getPackedGoodsInward() {
  const [rows] = await db.query(GET_PACKED_GOODS_INWARD);
  return rows;
}

// Add packed goods inward entry
export async function addPackedGoodsInward(data: InventoryData) {
  // Map frontend fields to DB columns; packed goods inward
  const values = [
    data.item_code || '',
    data.name,
    data.purchase_rate || 0,
    data.mrp || 0,
    data.gst || 0,
    data.discount || 0,
    data.unit_of_measurement || '',
    data.quantity || data.gross_amount || 0, /* inward_quantity */
    0, /* used_quantity */
    0, /* disposed_quantity */
    0, /* recovery_quantity */
    data.supplier_name || '',
    data.inward_date,
    data.inward_location || '',
    data.supplier_batch_no || '',
    data.self_batch_no || '',
    data.conversion || '',
    data.reason_to_dispose || '',
    data.note || '',
    data.customer_name || '',
    data.gross_amount || data.quantity || 0,
    data.approve_grn || 'no',
    4, // inventory_type_id for Inward Stock
    8  // item_type_id for Packed Goods
  ];

  await db.query(CREATE_INWARD_STOCK, values);
}

// Add packed goods used entry
export async function addPackedGoodsUsed(data: InventoryData) {
  // Map frontend fields to DB columns; packed goods used
  const values = [
    data.item_code || '',
    data.name,
    data.purchase_rate || 0,
    data.mrp || 0,
    data.gst || 0,
    data.discount || 0,
    data.unit_of_measurement || '',
    0, /* inward_quantity */
    data.quantity || data.used_qty || 0, /* used_quantity */
    0, /* disposed_quantity */
    0, /* recovery_quantity */
    data.supplier_name || '',
    data.inward_date || new Date().toISOString().slice(0, 10),
    data.inward_location || '',
    data.supplier_batch_no || '',
    data.self_batch_no || '',
    data.conversion || '',
    data.reason_to_dispose || '',
    data.note || '',
    data.customer_name || '',
    data.quantity || data.used_qty || 0,
    data.approve_grn || 'no',
    3, // inventory_type_id for Used Stock
    8  // item_type_id for Packed Goods
  ];

  await db.query(CREATE_INWARD_STOCK, values);
}

// Check dependencies before deletion
export async function checkInventoryDependencies(id: string) {
  try {
    const [grnRows] = await db.query(`
      SELECT COUNT(*) as count FROM grn WHERE inventory_id = ?
    `, [id]);
    
    const [otherDeps] = await db.query(`
      SELECT 
        (SELECT COUNT(*) FROM bom_product_item_batches WHERE inventory_id = ?) as batch_allocation_count,
        (SELECT COUNT(*) FROM inventory WHERE id != ? AND item_code = (SELECT item_code FROM inventory WHERE id = ?) AND inventory_type_id = 3) as used_count
    `, [id, id, id]);
    
    const grnCount = (grnRows as any[])[0]?.count || 0;
    const deps = (otherDeps as any[])[0];
    
    return {
      canDelete: grnCount === 0 && deps.batch_allocation_count === 0,
      dependencies: {
        grn: grnCount,
        batchAllocations: deps.batch_allocation_count,
        usedEntries: deps.used_count
      }
    };
  } catch (error) {
    console.error(`Error checking dependencies for inventory entry ${id}:`, error);
    throw error;
  }
}

// Delete inventory entry by ID
export async function deleteInventoryEntry(id: string) {
  try {
    // First check if there are any GRN records that reference this inventory entry
    const [grnRows] = await db.query(`
      SELECT id FROM grn WHERE inventory_id = ?
    `, [id]);
    
    const grnRecords = grnRows as any[];
    
    // If GRN records exist, delete them first (cascading delete)
    if (grnRecords.length > 0) {
      console.log(`Found ${grnRecords.length} GRN record(s) referencing inventory entry ${id}. Deleting GRN records first...`);
      
      for (const grnRecord of grnRecords) {
        try {
          await db.query(`DELETE FROM grn WHERE id = ?`, [grnRecord.id]);
          console.log(`Deleted GRN record ${grnRecord.id}`);
        } catch (grnError) {
          console.error(`Error deleting GRN record ${grnRecord.id}:`, grnError);
          throw new Error(`Failed to delete GRN record ${grnRecord.id}. Cannot proceed with inventory deletion.`);
        }
      }
    }
    
    // Check for other potential dependencies
    const [otherDeps] = await db.query(`
      SELECT 
        (SELECT COUNT(*) FROM bom_product_item_batches WHERE inventory_id = ?) as batch_allocation_count,
        (SELECT COUNT(*) FROM inventory WHERE id != ? AND item_code = (SELECT item_code FROM inventory WHERE id = ?) AND inventory_type_id = 3) as used_count
    `, [id, id, id]);
    
    const deps = (otherDeps as any[])[0];
    if (deps.batch_allocation_count > 0) {
      throw new Error(`Cannot delete inventory entry ${id} because it is referenced by ${deps.batch_allocation_count} batch allocation record(s).`);
    }
    
    // If no dependencies, proceed with deletion
    const [result] = await db.query(DELETE_INVENTORY_ENTRY, [id]);
    return result;
  } catch (error) {
    console.error(`Error deleting inventory entry ${id}:`, error);
    throw error;
  }
}

// Get inventory entry by ID
export async function getInventoryEntryById(id: string, itemTypeId: string) {
  const [rows] = await db.query(GET_INVENTORY_ENTRY_BY_ID, [id, itemTypeId]);
  
  // If this is a disposed entry, ensure it has the correct name
  if (rows && (rows as any[]).length > 0) {
    const entry = (rows as any[])[0];
    if (entry.inventory_type_id === 2 && entry.name && entry.name.startsWith('ITEM') && entry.item_code) {
      console.log(`Attempting to fix disposed entry ${id} name for item_type_id: ${entry.item_type_id}, item_code: ${entry.item_code}`);
      
      // Look up the correct name from the corresponding inward entry
      const [inwardRows] = await db.query(`
        SELECT name FROM inventory 
        WHERE item_code = ? AND inventory_type_id = 4 AND item_type_id = ?
        ORDER BY id DESC LIMIT 1
      `, [entry.item_code, entry.item_type_id]);
      
      if (inwardRows && (inwardRows as any[]).length > 0) {
        const correctName = (inwardRows as any[])[0].name;
        if (correctName && correctName !== entry.name) {
          // Update the disposed entry with the correct name
          await db.query('UPDATE inventory SET name = ? WHERE id = ?', [correctName, id]);
          console.log(`Fixed disposed entry ${id} name from "${entry.name}" to "${correctName}" for item_type_id: ${entry.item_type_id}`);
          // Update the entry object for immediate return
          entry.name = correctName;
        } else {
          console.log(`No name correction needed for disposed entry ${id}`);
        }
      } else {
        console.log(`No inward entry found for disposed entry ${id}, item_code: ${entry.item_code}, item_type_id: ${entry.item_type_id}`);
      }
    }
  }
  
  return rows;
}

// Delete inventory entries by batch
export async function deleteInventoryByBatch(itemTypeId: string, selfBatchNo: string) {
  const [result] = await db.query(DELETE_INVENTORY_BY_BATCH, [itemTypeId, selfBatchNo]);
  return result;
}

// Update inventory entry
export async function updateInventoryEntry(id: string, data: InventoryData) {
  // Build dynamic update query to only update provided fields
  const updateFields: string[] = [];
  const updateValues: any[] = [];
  
  // Only include fields that are explicitly provided
  if (data.item_code !== undefined) {
    updateFields.push('item_code = ?');
    updateValues.push(data.item_code);
  }
  
  if (data.name !== undefined) {
    updateFields.push('name = ?');
    updateValues.push(data.name);
  }
  
  if (data.purchase_rate !== undefined) {
    updateFields.push('purchase_rate = ?');
    updateValues.push(data.purchase_rate);
  }
  
  if (data.gross_amount !== undefined) {
    updateFields.push('gross_amount = ?');
    updateValues.push(data.gross_amount);
  }
  
  if (data.supplier_name !== undefined) {
    updateFields.push('supplier_name = ?');
    updateValues.push(data.supplier_name);
  }
  
  // Make date field optional - only update if provided
  if (data.inward_date !== undefined) {
    updateFields.push('inward_date = ?');
    // Format the date to YYYY-MM-DD format for MySQL
    const formattedDate = new Date(data.inward_date).toISOString().split('T')[0];
    updateValues.push(formattedDate);
  }
  
  if (data.inward_location !== undefined) {
    updateFields.push('inward_location = ?');
    updateValues.push(data.inward_location);
  }
  
  if (data.supplier_batch_no !== undefined) {
    updateFields.push('supplier_batch_no = ?');
    updateValues.push(data.supplier_batch_no);
  }
  
  if (data.self_batch_no !== undefined) {
    updateFields.push('self_batch_no = ?');
    updateValues.push(data.self_batch_no);
  }
  
  if (data.conversion !== undefined) {
    updateFields.push('conversion = ?');
    updateValues.push(data.conversion);
  }
  
  if (data.reason_to_dispose !== undefined) {
    updateFields.push('reason_to_dispose = ?');
    updateValues.push(data.reason_to_dispose);
  }
  
  if (data.note !== undefined) {
    updateFields.push('note = ?');
    updateValues.push(data.note);
  }
  
  if (data.customer_name !== undefined) {
    updateFields.push('customer_name = ?');
    updateValues.push(data.customer_name);
  }
  
  if (data.approve_grn !== undefined) {
    updateFields.push('approve_grn = ?');
    updateValues.push(data.approve_grn);
  }
  
  if (data.inventory_type_id !== undefined) {
    updateFields.push('inventory_type_id = ?');
    updateValues.push(data.inventory_type_id);
  }
  
  if (data.item_type_id !== undefined) {
    updateFields.push('item_type_id = ?');
    updateValues.push(data.item_type_id);
  }
  
  // If no fields to update, return early
  if (updateFields.length === 0) {
    return null;
  }
  
  // Build and execute dynamic update query
  const updateQuery = `UPDATE inventory SET ${updateFields.join(', ')} WHERE id = ?`;
  await db.query(updateQuery, [...updateValues, id]);
  
  // Update specific quantity columns based on inventory type
  if (data.quantity !== undefined && data.inventory_type_id) {
    const quantityUpdateQuery = `
      UPDATE inventory 
      SET 
        inward_quantity = CASE WHEN ? = 4 THEN ? ELSE inward_quantity END,
        used_quantity = CASE WHEN ? = 3 THEN ? ELSE used_quantity END,
        disposed_quantity = CASE WHEN ? = 2 THEN ? ELSE disposed_quantity END,
        recovery_quantity = CASE WHEN ? = 5 THEN ? ELSE recovery_quantity END
      WHERE id = ?
    `;
    
    await db.query(quantityUpdateQuery, [
      data.inventory_type_id, data.quantity, // inward
      data.inventory_type_id, data.quantity, // used  
      data.inventory_type_id, data.quantity, // disposed
      data.inventory_type_id, data.quantity, // recovery
      id
    ]);
  }
  
  // Return the updated entry for convenience
  const [rows] = await db.query("SELECT * FROM inventory WHERE id = ?", [id]);
  return (rows as any[])?.[0];
}

// Get closing stock for a specific item type
export async function getClosingStock(itemTypeId: string, selfBatchNo?: string) {
  if (selfBatchNo) {
    // Detailed info for one batch
    const [rows] = await db.query(GET_CLOSING_STOCK_DETAILED, [itemTypeId, selfBatchNo]);
    return (rows as any[])?.[0] || null;
  } else {
    // List all closing stock grouped by batch and item
    const [rows] = await db.query(GET_CLOSING_STOCK_LIST, [itemTypeId]);
    return rows;
  }
}

// Add disposed entry for any item type
export async function addDisposedEntry(data: InventoryData, itemTypeId: string) {
  // Ensure we have valid data for essential fields
  const itemName = data.name || data.itemName || 'Unknown Item';
  const itemCode = data.item_code || 'N/A';
  const quantity = data.quantity || 0;
  const reason = data.reason_to_dispose || data.reason || 'No reason provided';
  const unit = data.unit_of_measurement || 'PCS';
  const batchNo = data.self_batch_no || `DISPOSED_${Date.now()}`;
  
  // Try to fetch original entry details from inward or used entries to preserve data integrity
  let originalEntry = null;
  try {
    // First try to find in inward entries
    const [inwardRows] = await db.query(`
      SELECT * FROM inventory 
      WHERE item_code = ? AND self_batch_no = ? AND item_type_id = ? AND inventory_type_id = 4
      ORDER BY id DESC LIMIT 1
    `, [itemCode, batchNo, itemTypeId]);
    
    if (inwardRows && (inwardRows as any[]).length > 0) {
      originalEntry = (inwardRows as any[])[0];
      console.log(`Found original inward entry for disposal: ID ${originalEntry.id}, batch ${batchNo}`);
    } else {
      // Try to find in used entries
      const [usedRows] = await db.query(`
        SELECT * FROM inventory 
        WHERE item_code = ? AND self_batch_no = ? AND item_type_id = ? AND inventory_type_id = 3
        ORDER BY id DESC LIMIT 1
      `, [itemCode, batchNo, itemTypeId]);
      
      if (usedRows && (usedRows as any[]).length > 0) {
        originalEntry = (usedRows as any[])[0];
        console.log(`Found original used entry for disposal: ID ${originalEntry.id}, batch ${batchNo}`);
      }
    }
  } catch (error) {
    console.warn(`Could not fetch original entry details for disposal:`, error);
  }
  
  // Use original entry data if available, otherwise fall back to provided data
  const finalData = {
    itemCode: originalEntry?.item_code || itemCode,
    itemName: originalEntry?.name || itemName,
    purchaseRate: originalEntry?.purchase_rate || data.purchase_rate || 0,
    mrp: originalEntry?.mrp || data.mrp || 0,
    gst: originalEntry?.gst || data.gst || 0,
    discount: originalEntry?.discount || data.discount || 0,
    unit: originalEntry?.unit_of_measurement || unit,
    supplierName: originalEntry?.supplier_name || data.supplier_name || 'N/A',
    supplierBatchNo: originalEntry?.supplier_batch_no || data.supplier_batch_no || '',
    conversion: originalEntry?.conversion || data.conversion || '',
    note: originalEntry?.note || data.note || '',
    customerName: originalEntry?.customer_name || data.customer_name || ''
  };
  
  console.log(`Creating disposed entry for item: ${finalData.itemName}, batch: ${batchNo}, quantity: ${quantity}`);
  
  // Map only essential fields for disposed entries, leave others as defaults; write disposed_quantity
  const values = [
    finalData.itemCode, // item_code - MUST preserve from original entry exactly
    finalData.itemName, // name - MUST preserve from original entry exactly
    finalData.purchaseRate, // preserve purchase_rate from original entry
    finalData.mrp, // preserve mrp from original entry
    finalData.gst, // preserve gst from original entry
    finalData.discount, // preserve discount from original entry
    finalData.unit, // unit_of_measurement - preserve from original entry
    0, // inward_quantity
    0, // used_quantity
    quantity, // disposed_quantity
    0, // recovery_quantity
    finalData.supplierName, // supplier_name - preserve from original entry
    new Date().toISOString().slice(0, 10), // inward_date (disposal date)
    'Disposed', // inward_location - fixed value for disposal
    finalData.supplierBatchNo, // supplier_batch_no - preserve from original entry
    batchNo, // self_batch_no - links to original entry
    finalData.conversion, // conversion - preserve from original entry
    reason, // reason_to_dispose
    finalData.note, // note - preserve from original entry
    finalData.customerName, // customer_name - preserve from original entry
    quantity, // gross_amount
    'no', // approve_grn - not relevant for disposal
    2, // inventory_type_id for Disposed Stock
    itemTypeId // item_type_id
  ];

  const [result] = await db.query(CREATE_INWARD_STOCK, values);
  const insertedId = (result as any)?.insertId;
  
  console.log(`Successfully created disposed entry ID: ${insertedId} for item: ${finalData.itemName}, batch: ${batchNo}`);
  
  return insertedId;
}

// Get disposed entries for a specific item type
export async function getDisposedEntries(itemTypeId: string) {
  const [rows] = await db.query(`
    SELECT 
      i.*,
      COALESCE(NULLIF(i.name, ''), 'N/A') as item_name,
      COALESCE(i.gross_amount, i.disposed_quantity, 0) as quantity,
      COALESCE(NULLIF(i.self_batch_no, ''), CONCAT('DISPOSED_', i.id)) as self_batch_no,
      COALESCE(NULLIF(i.inward_location, ''), 'Disposed') as inward_location,
      COALESCE(i.inward_date, NOW()) as inward_date,
      COALESCE(NULLIF(i.supplier_name, ''), 'N/A') as supplier_name,
      COALESCE(NULLIF(i.item_code, ''), 'N/A') as item_code,
      COALESCE(NULLIF(i.reason_to_dispose, ''), 'No reason provided') as reason_to_dispose,
      COALESCE(NULLIF(i.unit_of_measurement, ''), 'PCS') as unit_of_measurement,
      COALESCE(i.id, 0) as id
    FROM inventory i 
    WHERE i.item_type_id = ? AND i.inventory_type_id = 2
    ORDER BY i.inward_date DESC
  `, [itemTypeId]);
  
  // Fix any disposed entries with incorrect names (like "ITEM009" instead of actual names)
  for (const row of rows as any[]) {
    if (row.name && row.name.startsWith('ITEM') && row.item_code) {
      console.log(`Attempting to fix disposed entry ${row.id} name for item_type_id: ${row.item_type_id}, item_code: ${row.item_code}`);
      
      // Look up the correct name from the corresponding inward entry
      const [inwardRows] = await db.query(`
        SELECT name FROM inventory 
        WHERE item_code = ? AND inventory_type_id = 4 AND item_type_id = ?
        ORDER BY id DESC LIMIT 1
      `, [row.item_code, row.item_type_id]);
      
      if (inwardRows && (inwardRows as any[]).length > 0) {
        const correctName = (inwardRows as any[])[0].name;
        if (correctName && correctName !== row.name) {
          // Update the disposed entry with the correct name
          await db.query('UPDATE inventory SET name = ? WHERE id = ?', [correctName, row.id]);
          console.log(`Fixed disposed entry ${row.id} name from "${row.name}" to "${correctName}" for item_type_id: ${row.item_type_id}`);
          // Update the row object for immediate display
          row.name = correctName;
          row.item_name = correctName;
        } else {
          console.log(`No name correction needed for disposed entry ${row.id}`);
        }
      } else {
        console.log(`No inward entry found for disposed entry ${row.id}, item_code: ${row.item_code}, item_type_id: ${row.item_type_id}`);
      }
    }
  }
  
  return rows;
}

// Update disposed entry
export async function updateDisposedEntry(id: string, data: InventoryData) {
  console.log(`Updating disposed entry ${id} with data:`, data);
  
  // First, get the current disposed entry to understand what we're updating
  const [currentEntryRows] = await db.query('SELECT * FROM inventory WHERE id = ?', [id]);
  const currentEntry = (currentEntryRows as any[])[0];
  
  if (!currentEntry) {
    throw new Error('Disposed entry not found');
  }
  
  // For disposed entries, ensure we have the correct item name from the inward entry
  // If the current name is wrong (like "ITEM009" instead of "Paper Ream"), fix it
  if (currentEntry.name && currentEntry.name.startsWith('ITEM') && currentEntry.item_code) {
    console.log(`Attempting to fix disposed entry name for item_type_id: ${currentEntry.item_type_id}, item_code: ${currentEntry.item_code}`);
    
    // Look up the correct name from the corresponding inward entry
    const [inwardRows] = await db.query(`
      SELECT name FROM inventory 
      WHERE item_code = ? AND inventory_type_id = 4 AND item_type_id = ?
      ORDER BY id DESC LIMIT 1
    `, [currentEntry.item_code, currentEntry.item_type_id]);
    
    if (inwardRows && (inwardRows as any[]).length > 0) {
      const correctName = (inwardRows as any[])[0].name;
      if (correctName && correctName !== currentEntry.name) {
        // Update the disposed entry with the correct name
        await db.query('UPDATE inventory SET name = ? WHERE id = ?', [correctName, id]);
        console.log(`Fixed disposed entry name from "${currentEntry.name}" to "${correctName}" for item_type_id: ${currentEntry.item_type_id}`);
        // Update the current entry object for consistency
        currentEntry.name = correctName;
      } else {
        console.log(`No name correction needed for disposed entry ${id}`);
      }
    } else {
      console.log(`No inward entry found for item_code: ${currentEntry.item_code}, item_type_id: ${currentEntry.item_type_id}`);
    }
  }
  
  // Only update the fields that are relevant for disposal
  const updateFields = [];
  const updateValues = [];
  
  // For disposed entries, we should preserve the original item_code and name from the inward entry
  // Only allow updates to quantity, reason, and other non-critical fields
  
  if (data.quantity !== undefined && data.quantity >= 0) {
    // For disposed entries, write into disposed_quantity and gross_amount
    updateFields.push('disposed_quantity = ?');
    updateValues.push(data.quantity);
    updateFields.push('gross_amount = ?');
    updateValues.push(data.quantity);
  }
  
  if (data.reason_to_dispose !== undefined && data.reason_to_dispose !== '') {
    updateFields.push('reason_to_dispose = ?');
    updateValues.push(data.reason_to_dispose);
  }
  
  if (data.unit_of_measurement !== undefined && data.unit_of_measurement !== '') {
    updateFields.push('unit_of_measurement = ?');
    updateValues.push(data.unit_of_measurement);
  }
  
  // Allow updating supplier_name if provided (for tracking purposes)
  if (data.supplier_name !== undefined && data.supplier_name !== '') {
    updateFields.push('supplier_name = ?');
    updateValues.push(data.supplier_name);
  }
  
  // Allow updating inward_date if provided (for tracking disposal date)
  if (data.inward_date !== undefined && data.inward_date !== '') {
    updateFields.push('inward_date = ?');
    // Format the date to YYYY-MM-DD format for MySQL
    const formattedDate = new Date(data.inward_date).toISOString().split('T')[0];
    updateValues.push(formattedDate);
  }
  
  if (updateFields.length === 0) {
    throw new Error('No fields to update');
  }
  
  updateValues.push(id);
  
  const updateQuery = `
    UPDATE inventory 
    SET ${updateFields.join(', ')}
    WHERE id = ?
  `;
  
  console.log(`Update query: ${updateQuery}`);
  console.log(`Update values:`, updateValues);
  
  const [result] = await db.query(updateQuery, updateValues);
  console.log(`Update result:`, result);
  
  // Return the updated entry
  const [rows] = await db.query("SELECT * FROM inventory WHERE id = ?", [id]);
  return (rows as any[])?.[0];
}

// Get previously used purchase order items
export async function getPreviouslyUsedPOItems(purchaseOrderId: number, itemTypeId: number) {
  try {
    console.log(`[Service] getPreviouslyUsedPOItems called with purchaseOrderId: ${purchaseOrderId}, itemTypeId: ${itemTypeId}`);
    
    // Query to find inventory entries that are PO entries and have the same purchase order
    const query = `
      SELECT DISTINCT 
        i.item_code as item_id,
        i.name as item_name,
        i.item_code as material_code,
        i.self_batch_no,
        i.supplier_batch_no,
        COUNT(*) as usage_count,
        SUM(i.inward_quantity) as total_used_quantity
      FROM inventory i
      INNER JOIN grn g ON i.id = g.inventory_id
      WHERE i.item_type_id = ? 
        AND i.note = 'PO_ENTRY'
        AND g.purchase_order_no = ?
      GROUP BY i.item_code, i.name, i.self_batch_no, i.supplier_batch_no
      ORDER BY i.item_code
    `;
    
    const [rows] = await db.query(query, [itemTypeId, purchaseOrderId]);
    console.log(`[Service] Found ${(rows as any[]).length} previously used PO items`);
    
    return rows;
  } catch (error) {
    console.error("Error in getPreviouslyUsedPOItems:", error);
    throw error;
  }
}
