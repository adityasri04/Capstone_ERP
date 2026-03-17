import db from "../../utils/db";
import * as sql from "./sql";
import { 
  CreatePurchaseOrderData, 
  UpdatePurchaseOrderData, 
  CreatePurchaseOrderItemData,
  VendorInfo} from "../../types/purchase_order";
import { getStepById } from "../production_plan/handler";

// Purchase Order Services
export async function getAllPurchaseOrdersService() {
  const [rows] = await db.query(sql.GET_ALL_PURCHASE_ORDERS);
  return rows;
}

export async function getPurchaseOrderByIdService(poId: number) {
  const [rows] = await db.query(sql.GET_PURCHASE_ORDER_BY_ID, [poId]);
  const result = rows as any[];
  return result[0] || null;
}

// Update createPurchaseOrderService function to handle new fields
export async function createPurchaseOrderService(data: CreatePurchaseOrderData) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Get vendor info if vendor_name is provided
    let vendorInfo: VendorInfo | null = null;
    if (data.vendor_name) {
      const [vendorRows] = await connection.query(sql.GET_VENDOR_INFO_BY_NAME, [data.vendor_name]);
      vendorInfo = (vendorRows as any[])[0] || null;
    }

    // Initialize total and GST
    const gst = data.gst ? parseFloat(data.gst.toString()) : 0;
    const total = 0; // Will be calculated when items are added

    // Create the purchase order
    const [result] = await connection.query(sql.CREATE_PURCHASE_ORDER, [
      data.vendor_name,
      vendorInfo?.vendor_id?.toString() || null, // vendor_code
      vendorInfo?.address1 || null,
      vendorInfo?.email || null,
      vendorInfo?.gst_no || null,
      data.po_no || null,
      data.shipping_name || null,
      data.shipping_address || null,
      data.shipping_contact_no || null,
      data.shipping_email_id || null,
      data.price_basis || null,
      data.delivery_schedule || null,
      data.payment_terms || vendorInfo?.payment_type || null,
      data.transportation || null,
      'Open', // Default status
      gst,
      total,
      total
    ]);

    const poId = (result as any).insertId;

    // Add items if provided
    if (data.items && data.items.length > 0) {
      for (const item of data.items) {
        await connection.query(sql.CREATE_PO_ITEM, [
          poId,
          item.item_name,
          item.description || null,
          item.material_code || null,
          item.hsn_code || null,
          item.batch_no || null,
          item.quantity,
          item.unit_price
        ]);
      }
      
      // Update total based on items
      await connection.query(sql.UPDATE_PO_TOTAL, [poId]);
    }

    await connection.commit();
    return { success: true, message: "Purchase Order created successfully", poId };

  } catch (error) {
    await connection.rollback();
    console.error("Error during purchase order creation:", error);
    throw new Error("Failed to create purchase order");
  } finally {
    connection.release();
  }
}

// Update updatePurchaseOrderService to handle GST
export async function updatePurchaseOrderService(poId: number, data: UpdatePurchaseOrderData) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    // Check if PO exists
    const [existingPO] = await connection.query(sql.GET_PURCHASE_ORDER_BY_ID, [poId]);
    if (!(existingPO as any[]).length) {
      throw new Error("Purchase Order not found");
    }

    const existingData = (existingPO as any[])[0];
    const gst = data.gst !== undefined ? parseFloat(data.gst.toString()) : existingData.gst;

    // Get vendor info if vendor_name is provided
    let vendorInfo: VendorInfo | null = null;
    if (data.vendor_name) {
      const [vendorRows] = await connection.query(sql.GET_VENDOR_INFO_BY_NAME, [data.vendor_name]);
      vendorInfo = (vendorRows as any[])[0] || null;
    }
    
    // Update purchase order
    await connection.query(sql.UPDATE_PURCHASE_ORDER, [
      data.vendor_name || existingData.vendor_name,
      vendorInfo?.vendor_id?.toString() || existingData.vendor_code,
      vendorInfo?.address1 || existingData.address,
      vendorInfo?.email || existingData.email_id,
      vendorInfo?.gst_no || existingData.gstin,
      data.po_no || existingData.po_no,
      data.shipping_name || existingData.shipping_name,
      data.shipping_address || existingData.shipping_address,
      data.shipping_contact_no || existingData.shipping_contact_no,
      data.shipping_email_id || existingData.shipping_email_id,
      data.price_basis || existingData.price_basis,
      data.delivery_schedule || existingData.delivery_schedule,
      data.payment_terms || vendorInfo?.payment_type || existingData.payment_terms,
      data.transportation || existingData.transportation,
      data.status || existingData.status,
      gst,
      poId
    ]);

    await connection.commit();
    return { success: true, message: "Purchase Order updated successfully" };

  } catch (error) {
    await connection.rollback();
    console.error("Error during purchase order update:", error);
    throw new Error("Failed to update purchase order");
  } finally {
    connection.release();
  }
}

export async function deletePurchaseOrderService(poId: number) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Check if PO exists
    const [existingPO] = await connection.query(sql.GET_PURCHASE_ORDER_BY_ID, [poId]);
    if (!(existingPO as any[]).length) {
      throw new Error("Purchase Order not found");
    }

    // Delete all items first (cascade should handle this, but being explicit)
    await connection.query(sql.DELETE_ALL_PO_ITEMS, [poId]);
    
    // Delete the purchase order
    await connection.query(sql.DELETE_PURCHASE_ORDER, [poId]);

    await connection.commit();
    return { success: true, message: "Purchase Order deleted successfully" };

  } catch (error) {
    await connection.rollback();
    console.error("Error during purchase order deletion:", error);
    throw new Error("Failed to delete purchase order");
  } finally {
    connection.release();
  }
}

// Purchase Order Items Services
export async function getPOItemsService(poId: number) {
  console.log(`[Backend] getPOItemsService called with poId: ${poId} (type: ${typeof poId})`);
  const [rows] = await db.query(sql.GET_PO_ITEMS, [poId]);
  console.log(`[Backend] getPOItemsService query result:`, rows);
  console.log(`[Backend] getPOItemsService returning ${(rows as any[]).length} items`);
  return rows;
}

// Get available purchase order items with usage status
export async function getAvailablePOItemsService(poId: number) {
  console.log(`[Backend] getAvailablePOItemsService called with poId: ${poId}`);
  const [rows] = await db.query(sql.GET_AVAILABLE_PO_ITEMS, [poId]);
  console.log(`[Backend] getAvailablePOItemsService returning ${(rows as any[]).length} items`);
  return rows;
}

// Update purchase order item usage when used in inward entry
export async function updatePOItemUsageService(poId: number, itemId: number, usedQuantity: number) {
  console.log(`[Backend] updatePOItemUsageService called with poId: ${poId}, itemId: ${itemId}, usedQuantity: ${usedQuantity}`);
  
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // Update the used quantity (set to any positive value to mark as unavailable)
    await connection.query(sql.UPDATE_PO_ITEM_USAGE, [usedQuantity, itemId, poId]);
    
    await connection.commit();
    console.log(`[Backend] Successfully updated usage for item ${itemId} in PO ${poId}`);
    return { success: true, message: "Usage updated successfully" };
  } catch (error) {
    await connection.rollback();
    console.error("Error updating PO item usage:", error);
    throw new Error("Failed to update PO item usage");
  } finally {
    connection.release();
  }
}

// Get purchase order item usage status
export async function getPOItemUsageStatusService(poId: number) {
  console.log(`[Backend] getPOItemUsageStatusService called with poId: ${poId}`);
  const [rows] = await db.query(sql.GET_PO_ITEM_USAGE_STATUS, [poId]);
  console.log(`[Backend] getPOItemUsageStatusService returning ${(rows as any[]).length} items`);
  return rows;
}

// Update createPOItemService to recalculate the total after adding an item
export async function createPOItemService(poId: number, itemData: CreatePurchaseOrderItemData) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Insert the item into purchase_order_items_list
    const [result] = await connection.query(sql.CREATE_PO_ITEM, [
      poId,
      itemData.item_name,
      itemData.description || null,
      itemData.material_code || null,
      itemData.hsn_code || null,
      itemData.batch_no || null,
      itemData.quantity,
      itemData.unit_price
    ]);

    // Update the total in the purchase_orders table
    await connection.query(sql.UPDATE_PO_TOTAL, [poId]);

    await connection.commit();
    return { success: true, message: "Item added successfully", itemId: (result as any).insertId };
  } catch (error) {
    await connection.rollback();
    console.error("Error adding item to purchase order:", error);
    throw new Error("Failed to add item to purchase order");
  } finally {
    connection.release();
  }
}

// Update updatePOItemService to recalculate the total after updating an item
export async function updatePOItemService(poId: number, itemId: number, itemData: CreatePurchaseOrderItemData) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // Update the item
    const [result] = await connection.query(sql.UPDATE_PO_ITEM, [
      itemData.item_name,
      itemData.description || null,
      itemData.material_code || null,
      itemData.hsn_code || null,
      itemData.batch_no || null,
      itemData.quantity,
      itemData.unit_price,
      itemId,
      poId
    ]);

    if ((result as any).affectedRows === 0) {
      throw new Error("Item not found or not associated with this PO");
    }

    // Update the total in the purchase_orders table
    await connection.query(sql.UPDATE_PO_TOTAL, [poId]);

    await connection.commit();
    return { success: true, message: "Item updated successfully" };
  } catch (error) {
    await connection.rollback();
    console.error("Error updating purchase order item:", error);
    throw new Error("Failed to update purchase order item");
  } finally {
    connection.release();
  }
}

// Update deletePOItemService to recalculate the total after deleting an item
export async function deletePOItemService(poId: number, itemId: number) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // Delete the item
    const [result] = await connection.query(sql.DELETE_PO_ITEM, [itemId, poId]);

    if ((result as any).affectedRows === 0) {
      throw new Error("Item not found or not associated with this PO");
    }

    // Update the total in the purchase_orders table
    await connection.query(sql.UPDATE_PO_TOTAL, [poId]);

    await connection.commit();
    return { success: true, message: "Item deleted successfully" };
  } catch (error) {
    await connection.rollback();
    console.error("Error deleting purchase order item:", error);
    throw new Error("Failed to delete purchase order item");
  } finally {
    connection.release();
  }
}

// Utility Services
export async function getVendorInfoByNameService(vendorName: string) {
  const [rows] = await db.query(sql.GET_VENDOR_INFO_BY_NAME, [vendorName]);
  const result = rows as any[];
  return result[0] || null;
}

export async function getApprovedVendorsService() {
  const [rows] = await db.query(sql.GET_APPROVED_VENDORS);
  return rows;
}

export async function searchItemsPoService(term: string) {
  const searchTerm = `%${term}%`;
  const [rows] = await db.query(`
    SELECT 
      item_id, 
      item_code, 
      item_name,
      stage_description as item_description, 
      hsn_code,
      price as unit_price,
      model_no,
      item_type,
      specification
    FROM 
      item_master 
    WHERE 
      item_name LIKE ? OR 
      item_code LIKE ? OR 
      stage_description LIKE ? OR 
      hsn_code LIKE ?
    LIMIT 50
  `, [searchTerm, searchTerm, searchTerm, searchTerm]);
  
  return rows;
}

// Add this function to your service.ts
async function getItemTypeId(connection: any, itemName: string, materialCode: string) {
  // Try to find the item in item_master
  const [rows] = await connection.query(
    `SELECT item_type FROM item_master WHERE item_name = ? OR item_code = ? LIMIT 1`,
    [itemName, materialCode]
  );
  
  return (rows as any[])[0]?.item_type || null;
}

// Add function to update just the GST rate
export async function updatePOGstService(poId: number, gst: number) {
  const [result] = await db.query(sql.UPDATE_PO_GST, [gst, poId]);
  const affectedRows = (result as { affectedRows?: number }).affectedRows || 0;

  if (affectedRows === 0) {
    throw new Error(`Failed to update GST for PO ID: ${poId}`);
  }

  return { success: true, message: `Purchase Order GST updated to ${gst}%` };
}

// Update getPOTotalService to return total and grand_total
export async function getPOTotalService(poId: number) {
  try {
    const [rows] = await db.query(sql.GET_PO_TOTAL_FROM_VIEW, [poId]);
    const result = rows as any[];
    
    console.log(`Purchase order total for PO #${poId}:`, result);
    
    if (!result || result.length === 0) {
      console.log(`No total found for PO #${poId}, returning 0`);
      return { total: 0, grand_total: 0, calculated_total: 0 };
    }
    
    return { 
      total: Number(result[0]?.total || 0),
      grand_total: Number(result[0]?.grand_total || 0),
      calculated_total: Number(result[0]?.calculated_total || 0)
    };
  } catch (error) {
    console.error(`Error getting total for PO #${poId}:`, error);
    return { total: 0, grand_total: 0, calculated_total: 0 };
  }
}

// Update updatePOStatusService to check GRNs before allowing closure
export async function updatePOStatusService(poId: number, status: 'Open' | 'Close') {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // If trying to close the PO, check if all GRNs are approved
    if (status === 'Close') {
      const [rows] = await connection.query(sql.CHECK_ALL_GRNS_APPROVED, [poId]);
      const result = rows as any[];
      
      if (result.length > 0) {
        const { po_no, total_grns, approved_grns } = result[0];
        
        // Only proceed if there are no GRNs or all GRNs are approved
        if (total_grns > 0 && approved_grns < total_grns) {
          throw new Error(`Cannot close PO #${po_no} - ${approved_grns} of ${total_grns} GRNs approved. All GRNs must be approved before closing.`);
        }
      }
    }

    // Update the status in the purchase order table
    const [result] = await connection.query(sql.UPDATE_PO_STATUS, [status, poId]);
    const affectedRows = (result as { affectedRows?: number }).affectedRows || 0;

    if (affectedRows === 0) {
      throw new Error(`Failed to update status for PO ID: ${poId}`);
    }

    await connection.commit();
    return { success: true, message: `Purchase Order status updated to ${status}` };
  } catch (error) {
    await connection.rollback();
    let errorMessage = "Unknown error";
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    throw new Error(errorMessage);
  } finally {
    connection.release();
  }
}