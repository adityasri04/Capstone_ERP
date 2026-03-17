import db from "../../utils/db";
import * as sql from "./sql";

export async function getAllSalesOrdersService() {
  const [rows] = await db.query(sql.GET_ALL_SALES_ORDERS);
  return rows;
}

export async function getSalesOrderByIdService(id: number) {
  const [rows] = await db.query(sql.GET_SALES_ORDER_BY_ID, [id]);
  const result = rows as any[];
  return result[0] || null;
}

// Update createSalesOrderService to include total and gst
export async function createSalesOrderService(data: any) {
  const total = 0; // Default to 0, will be updated when items are added
  const gst = data.gst || 0; // Default GST to 0 if not provided
  
  // Note: End customer auto-creation removed as dealer selection is no longer required
  
  const [result] = await db.query(sql.CREATE_SALES_ORDER, [
    data.customer_name,
    data.dealer_name || null,
    data.end_customer_name || null,
    data.proposed_delivery_date,
    data.delivery_challan || null,
    data.payment_method || null,
    data.delivery_by || null,
    data.date,
    data.address || null,
    data.price_basis || null,
    data.delivery_schedule || null,
    data.payment_terms || null,
    data.transportation || null,
    data.warranty_period || null,
    data.status === 'closed' ? 'closed' : 'sales',
    data.quotation_id || null, // Add quotation_id field
    total,
    gst
  ]);
  return result;
}


// Update updateSalesOrderService to include gst
export async function updateSalesOrderService(id: number, data: any) {
  const [result] = await db.query(sql.UPDATE_SALES_ORDER, [
    data.customer_name,
    data.dealer_name || null,
    data.end_customer_name || null,
    data.proposed_delivery_date,
    data.delivery_challan || null,
    data.payment_method || null,
    data.delivery_by || null,
    data.date,
    data.address || null,
    data.price_basis || null,
    data.delivery_schedule || null,
    data.payment_terms || null,
    data.transportation || null,
    data.warranty_period || null,
    data.gst || 0, // Add GST field
    id,
  ]);
  return result;
}

export async function deleteSalesOrderService(id: number) {
  const [result] = await db.query(sql.DELETE_SALES_ORDER, [id]);
  return result;
}

export async function closeSalesOrderService(id: number) {
  try {
    console.log(`Starting to close sales order ID: ${id}`);
    
    // First, get all items from the sales order
    const items = await getSalesOrderItems(id);
    console.log(`Found ${items.length} items in sales order ID: ${id}`);
    
    if (items && items.length > 0) {
      console.log(`Processing inventory deduction for ${items.length} items...`);
      // Process inventory deduction for each item
      await processInventoryDeduction(items);
      console.log(`Completed inventory deduction processing for sales order ID: ${id}`);
    } else {
      console.log(`No items found in sales order ID: ${id}, skipping inventory processing`);
    }
    
    // Move to closed by updating status to 'closed'
    console.log(`Updating sales order ID: ${id} status to 'closed'`);
    const [result] = await db.query(sql.CLOSE_SALES_ORDER, [id]);
    console.log(`Successfully closed sales order ID: ${id}`);
    
    return result;
  } catch (error) {
    console.error("Error in closeSalesOrderService:", error);
    throw error;
  }
}

// Get sales order items for inventory processing
async function getSalesOrderItems(salesOrderId: number) {
  try {
    const [rows] = await db.query(`
      SELECT * FROM sc_orders_list WHERE sales_order_id = ?
    `, [salesOrderId]);
    return rows as any[];
  } catch (error) {
    console.error("Error fetching sales order items:", error);
    throw error;
  }
}

// Process inventory deduction for sales order items
async function processInventoryDeduction(items: any[]) {
  for (const item of items) {
    try {
      console.log(`Processing inventory deduction for item: ${item.product_name}, batch: ${item.batch_no}, quantity: ${item.quantity}`);
      
      // Find the corresponding inventory entry in the INWARD section
      // We need to match by item_code (which should be the product_name) and batch number
      const [inventoryRows] = await db.query(`
        SELECT * FROM inventory 
        WHERE (item_code = ? OR name = ?) 
        AND inventory_type_id = 4 
        AND (self_batch_no = ? OR supplier_batch_no = ?)
        ORDER BY id DESC 
        LIMIT 1
      `, [item.product_name, item.product_name, item.batch_no, item.batch_no]);
      
      if (inventoryRows && (inventoryRows as any[]).length > 0) {
        const inventoryEntry = (inventoryRows as any[])[0];
        console.log(`Found inventory entry: ID ${inventoryEntry.id}, current inward_quantity: ${inventoryEntry.inward_quantity}`);
        
        // Check if we have enough quantity to deduct
        if (inventoryEntry.inward_quantity >= item.quantity) {
          // Deduct quantity from INWARD section
          await deductFromInward(inventoryEntry.id, item.quantity, inventoryEntry.inward_quantity);
          
          // Add quantity to USED section (update existing or create new)
          await addToUsed(inventoryEntry, item);
          
          // Verify the math is correct
          await verifyInventoryMath(item, inventoryEntry, item.quantity);
          
          console.log(`Successfully processed ${item.quantity} units for item: ${item.product_name}`);
        } else {
          console.warn(`Insufficient quantity in INWARD section for item: ${item.product_name}. Available: ${inventoryEntry.inward_quantity}, Required: ${item.quantity}`);
          // Still add to USED section but with available quantity
          const availableQuantity = Math.max(0, inventoryEntry.inward_quantity);
          if (availableQuantity > 0) {
            await deductFromInward(inventoryEntry.id, availableQuantity, inventoryEntry.inward_quantity);
            await addToUsed(inventoryEntry, { ...item, quantity: availableQuantity });
            
            // Verify the math is correct
            await verifyInventoryMath(item, inventoryEntry, availableQuantity);
            
            console.log(`Processed available quantity ${availableQuantity} for item: ${item.product_name}`);
          }
        }
      } else {
        console.warn(`No inventory entry found for item: ${item.product_name} with batch: ${item.batch_no}`);
        // Try to find by just item_code without batch number as fallback
        const [fallbackRows] = await db.query(`
          SELECT * FROM inventory 
          WHERE (item_code = ? OR name = ?) 
          AND inventory_type_id = 4 
          ORDER BY inward_quantity DESC 
          LIMIT 1
        `, [item.product_name, item.product_name]);
        
        if (fallbackRows && (fallbackRows as any[]).length > 0) {
          const fallbackEntry = (fallbackRows as any[])[0];
          console.log(`Found fallback inventory entry: ID ${fallbackEntry.id}, current inward_quantity: ${fallbackEntry.inward_quantity}`);
          
          if (fallbackEntry.inward_quantity >= item.quantity) {
            await deductFromInward(fallbackEntry.id, item.quantity, fallbackEntry.inward_quantity);
            await addToUsed(fallbackEntry, item);
            
            // Verify the math is correct
            await verifyInventoryMath(item, fallbackEntry, item.quantity);
            
            console.log(`Successfully processed ${item.quantity} units for item: ${item.product_name} using fallback entry`);
          } else {
            const availableQuantity = Math.max(0, fallbackEntry.inward_quantity);
            if (availableQuantity > 0) {
              await deductFromInward(fallbackEntry.id, availableQuantity, fallbackEntry.inward_quantity);
              await addToUsed(fallbackEntry, { ...item, quantity: availableQuantity });
              
              // Verify the math is correct
              await verifyInventoryMath(item, fallbackEntry, availableQuantity);
              
              console.log(`Processed available quantity ${availableQuantity} for item: ${item.product_name} using fallback entry`);
            }
          }
        }
      }
    } catch (error) {
      console.error(`Error processing inventory deduction for item ${item.product_name}:`, error);
      // Continue with other items even if one fails
    }
  }
}

// Deduct quantity from INWARD section
async function deductFromInward(inventoryId: number, quantity: number, currentQuantity: number) {
  try {
    const newQuantity = Math.max(0, currentQuantity - quantity);
    
    await db.query(`
      UPDATE inventory 
      SET inward_quantity = ?
      WHERE id = ?
    `, [newQuantity, inventoryId]);
    
    console.log(`Deducted ${quantity} from inventory ID ${inventoryId}. Old: ${currentQuantity}, New: ${newQuantity}`);
  } catch (error) {
    console.error("Error deducting from inward:", error);
    throw error;
  }
}

// Add quantity to USED section
async function addToUsed(inventoryEntry: any, salesOrderItem: any) {
  try {
    console.log(`Processing USED section update for item: ${salesOrderItem.product_name}, batch: ${salesOrderItem.batch_no}, quantity: ${salesOrderItem.quantity}`);
    
    // First, try to find an existing USED entry with the same batch number
    const [existingUsedRows] = await db.query(`
      SELECT * FROM inventory 
      WHERE (item_code = ? OR name = ?) 
      AND inventory_type_id = 3 
      AND (self_batch_no = ? OR supplier_batch_no = ?)
      AND item_type_id = ?
      LIMIT 1
    `, [
      inventoryEntry.item_code || inventoryEntry.name, 
      inventoryEntry.name || inventoryEntry.item_code, 
      salesOrderItem.batch_no, 
      salesOrderItem.batch_no,
      inventoryEntry.item_type_id
    ]);
    
    if (existingUsedRows && (existingUsedRows as any[]).length > 0) {
      // Update existing USED entry
      const existingUsedEntry = (existingUsedRows as any[])[0];
      const currentUsedQuantity = Number(existingUsedEntry.used_quantity || 0);
      const addingQuantity = Number(salesOrderItem.quantity || 0);
      const newUsedQuantity = currentUsedQuantity + addingQuantity;
      
      // Debug logging to ensure we're working with numbers
      console.log(`DEBUG: currentUsedQuantity type: ${typeof currentUsedQuantity}, value: ${currentUsedQuantity}`);
      console.log(`DEBUG: addingQuantity type: ${typeof addingQuantity}, value: ${addingQuantity}`);
      console.log(`DEBUG: newUsedQuantity type: ${typeof newUsedQuantity}, value: ${newUsedQuantity}`);
      
      console.log(`Found existing USED entry ID: ${existingUsedEntry.id}, ADDING ${addingQuantity} INTO used_quantity: ${currentUsedQuantity} + ${addingQuantity} = ${newUsedQuantity}`);
      
      await db.query(`
        UPDATE inventory 
        SET used_quantity = CAST(? AS DECIMAL(10,2)),
            note = CONCAT(?, ' | Consumed from Sales Order - ', ?, ' (Batch: ', ?, ')')
        WHERE id = ?
      `, [
        newUsedQuantity,
        existingUsedEntry.note || '',
        salesOrderItem.product_name,
        salesOrderItem.batch_no || 'N/A',
        existingUsedEntry.id
      ]);
      
      // Verify the update was successful
      const [verifyRows] = await db.query(`SELECT used_quantity FROM inventory WHERE id = ?`, [existingUsedEntry.id]);
      const updatedValue = (verifyRows as any[])[0]?.used_quantity;
      console.log(`✅ Successfully ADDED ${addingQuantity} units INTO existing USED entry ID: ${existingUsedEntry.id}`);
      console.log(`   Verification: Database now shows used_quantity = ${updatedValue} (should be ${newUsedQuantity})`);
      
      return existingUsedEntry.id;
      
    } else {
      // Create new USED entry if none exists for this batch
      console.log(`No existing USED entry found for batch: ${salesOrderItem.batch_no}, creating new entry`);
      
      const usedData = {
        item_code: inventoryEntry.item_code || inventoryEntry.name,
        name: inventoryEntry.name || inventoryEntry.item_code,
        purchase_rate: inventoryEntry.purchase_rate || 0,
        mrp: inventoryEntry.mrp || 0,
        gst: inventoryEntry.gst || 0,
        discount: inventoryEntry.discount || 0,
        unit_of_measurement: inventoryEntry.unit_of_measurement || 'PCS',
        quantity: salesOrderItem.quantity,
        supplier_name: inventoryEntry.supplier_name || '',
        inward_date: new Date().toISOString().slice(0, 10),
        inward_location: 'Sales Order Consumption',
        supplier_batch_no: inventoryEntry.supplier_batch_no || '',
        self_batch_no: inventoryEntry.self_batch_no || '',
        conversion: inventoryEntry.conversion || '',
        note: `Consumed from Sales Order - ${salesOrderItem.product_name} (Batch: ${salesOrderItem.batch_no || 'N/A'})`,
        customer_name: '',
        approve_grn: 'no'
      };
      
      // Insert into USED section (inventory_type_id = 3)
      const values = [
        usedData.item_code || '',
        usedData.name,
        usedData.purchase_rate || 0,
        usedData.mrp || 0,
        usedData.gst || 0,
        usedData.discount || 0,
        usedData.unit_of_measurement || 'PCS',
        0, /* inward_quantity */
        usedData.quantity || 0, /* used_quantity */
        0, /* disposed_quantity */
        0, /* recovery_quantity */
        usedData.supplier_name || '',
        usedData.inward_date,
        usedData.inward_location || '',
        usedData.supplier_batch_no || '',
        usedData.self_batch_no || '',
        usedData.conversion || '',
        '', /* reason_to_dispose */
        usedData.note || '',
        usedData.customer_name || '',
        usedData.quantity || 0,
        usedData.approve_grn || 'no',
        3, // inventory_type_id for Used Stock
        inventoryEntry.item_type_id // item_type_id - preserve the subform type
      ];
      
      const [result] = await db.query(`
        INSERT INTO inventory (
          item_code, name, purchase_rate, mrp, gst, discount, unit_of_measurement,
          inward_quantity, used_quantity, disposed_quantity, recovery_quantity,
          supplier_name, inward_date, inward_location, supplier_batch_no, self_batch_no,
          conversion, reason_to_dispose, note, customer_name, gross_amount, approve_grn,
          inventory_type_id, item_type_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, values);
      
      const insertedId = (result as any)?.insertId;
      console.log(`Successfully created new USED entry ID: ${insertedId} with ${salesOrderItem.quantity} units for item: ${salesOrderItem.product_name}`);
      
      return insertedId;
    }
  } catch (error) {
    console.error("Error processing USED section update:", error);
    throw error;
  }
}

// Verify inventory math after processing
async function verifyInventoryMath(salesOrderItem: any, inventoryEntry: any, processedQuantity: number) {
  try {
    // Get updated INWARD quantity
    const [inwardRows] = await db.query(`
      SELECT inward_quantity FROM inventory WHERE id = ?
    `, [inventoryEntry.id]);
    
    const updatedInwardQuantity = (inwardRows as any[])[0]?.inward_quantity || 0;
    
    // Get USED quantity for this batch
    const [usedRows] = await db.query(`
      SELECT used_quantity FROM inventory 
      WHERE (item_code = ? OR name = ?) 
      AND inventory_type_id = 3 
      AND (self_batch_no = ? OR supplier_batch_no = ?)
      AND item_type_id = ?
      LIMIT 1
    `, [
      inventoryEntry.item_code || inventoryEntry.name,
      inventoryEntry.name || inventoryEntry.item_code,
      salesOrderItem.batch_no,
      salesOrderItem.batch_no,
      inventoryEntry.item_type_id
    ]);
    
    const usedQuantity = (usedRows as any[])[0]?.used_quantity || 0;
    
    // Verify math: Original INWARD - Processed = New INWARD, and USED should include processed quantity
    const originalInward = inventoryEntry.inward_quantity;
    const expectedInward = Math.max(0, originalInward - processedQuantity);
    
    console.log(`Inventory Math Verification for ${salesOrderItem.product_name} (Batch: ${salesOrderItem.batch_no}):`);
    console.log(`  Original INWARD: ${originalInward}`);
    console.log(`  Processed Quantity: ${processedQuantity}`);
    console.log(`  Expected INWARD: ${expectedInward}`);
    console.log(`  Actual INWARD: ${updatedInwardQuantity}`);
    console.log(`  USED Quantity: ${usedQuantity}`);
    console.log(`  Math Check: ${expectedInward === updatedInwardQuantity ? '✅ PASS' : '❌ FAIL'}`);
    
    return {
      originalInward,
      processedQuantity,
      expectedInward,
      actualInward: updatedInwardQuantity,
      usedQuantity,
      mathCorrect: expectedInward === updatedInwardQuantity
    };
  } catch (error) {
    console.error("Error verifying inventory math:", error);
    return null;
  }
}


// Add function to update just the GST rate
export async function updateSalesOrderGstService(id: number, gst: number) {
  const [result] = await db.query(sql.UPDATE_SALES_ORDER_GST, [gst, id]);
  return result;
}

// Add function to update the total based on item amounts
export async function updateSalesOrderTotalService(id: number) {
  const [result] = await db.query(sql.UPDATE_SALES_ORDER_TOTAL, [id, id]);
  return result;
}


export async function pushToQualityService(data: {
  product_name: string;
  hsn_code: string;
}) {
  try {
    // Get item master details
    const [itemRows] = await db.query(sql.GET_ITEM_MASTER_BY_PRODUCT_NAME, [
      data.product_name,
      data.product_name
    ]);
    
    const itemMaster = (itemRows as any[])[0];
    if (!itemMaster) {
      throw new Error(`Item not found in item_master: ${data.product_name}`);
    }

    // Check if already exists in quality
    const [existsRows] = await db.query(sql.CHECK_QUALITY_ITEM_EXISTS, [
      itemMaster.item_id
    ]);
    
    if ((existsRows as any[])[0]?.count > 0) {
      throw new Error(`Item already exists in quality table`);
    }

    // Insert into quality table
    const [result] = await db.query(sql.INSERT_QUALITY_ITEM, [
      itemMaster.item_id,
      itemMaster.item_type || null,
      itemMaster.product_name,
      itemMaster.item_code || null,
      data.hsn_code || itemMaster.hsn_code || null,
      itemMaster.model_no || null,
      itemMaster.specification || null
    ]);

    return result;
  } catch (error) {
    console.error("Error in pushToQualityService:", error);
    throw error;
  }
}

export async function pushToInstallationService(data: {
  product_name: string;
  hsn_code: string;
}) {
  try {
    // Get item master details
    const [itemRows] = await db.query(sql.GET_ITEM_MASTER_BY_PRODUCT_NAME, [
      data.product_name,
      data.product_name
    ]);
    
    const itemMaster = (itemRows as any[])[0];
    if (!itemMaster) {
      throw new Error(`Item not found in item_master: ${data.product_name}`);
    }

    // Check if already exists in installations
    const [existsRows] = await db.query(sql.CHECK_INSTALLATION_ITEM_EXISTS, [
      itemMaster.item_id
    ]);
    
    if ((existsRows as any[])[0]?.count > 0) {
      throw new Error(`Item already exists in installations table`);
    }

    // Insert into installations table
    const [result] = await db.query(sql.INSERT_INSTALLATION_ITEM, [
      itemMaster.item_id,
      itemMaster.item_type || null,
      itemMaster.product_name,
      itemMaster.item_code || null,
      data.hsn_code || itemMaster.hsn_code || null,
      itemMaster.model_no || null,
      itemMaster.specification || null,
      'ready to dispatch'
    ]);

    return result;
  } catch (error) {
    console.error("Error in pushToInstallationService:", error);
    throw error;
  }
}