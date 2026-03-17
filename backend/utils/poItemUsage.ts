import db from "./db";
import * as poService from "../controller/purchase_order/service";

/**
 * 
 * @param poId 
 * @param itemId 
 * @param usedQuantity 
 * @param materialCode 
 */
export async function updatePOItemUsage(poId: number, itemId: number, usedQuantity: number, materialCode?: string): Promise<{ success: boolean; message: string }> {
  try {
    console.log(`[PO Usage] Updating usage for PO ${poId}, Item ${itemId}, Quantity: ${usedQuantity}`);
    
    // Verify the item exists and get current usage
    const [itemRows] = await db.query(
      `SELECT item_id, po_id, material_code, quantity, COALESCE(used_quantity, 0) as used_quantity 
       FROM purchase_order_items_list 
       WHERE item_id = ? AND po_id = ?`,
      [itemId, poId]
    );

    if (!Array.isArray(itemRows) || itemRows.length === 0) {
      throw new Error(`Purchase order item not found: PO ${poId}, Item ${itemId}`);
    }

    const item = itemRows[0] as any;
    
    // Verify material code if provided
    if (materialCode && item.material_code !== materialCode) {
      console.warn(`[PO Usage] Material code mismatch for PO ${poId}, Item ${itemId}. Expected: ${materialCode}, Found: ${item.material_code}`);
    }

    // Check if item has already been used
    if (item.used_quantity > 0) {
      throw new Error(`Item has already been used and is unavailable`);
    }

    // Update the usage
    const result = await poService.updatePOItemUsageService(poId, itemId, usedQuantity);
    
    console.log(`[PO Usage] Successfully updated usage for PO ${poId}, Item ${itemId}`);
    return result;
  } catch (error) {
    console.error(`[PO Usage] Error updating usage for PO ${poId}, Item ${itemId}:`, error);
    throw error;
  }
}

/**
 * Checks if a purchase order item is available for use
 * @param poId - Purchase Order ID
 * @param itemId - Purchase Order Item ID
 */
export async function isPOItemAvailable(poId: number, itemId: number): Promise<{ available: boolean; availableQuantity: number; message: string }> {
  try {
    const [itemRows] = await db.query(
      `SELECT item_id, po_id, material_code, quantity, COALESCE(used_quantity, 0) as used_quantity, is_fully_used
       FROM purchase_order_items_list 
       WHERE item_id = ? AND po_id = ?`,
      [itemId, poId]
    );

    if (!Array.isArray(itemRows) || itemRows.length === 0) {
      return { available: false, availableQuantity: 0, message: "Purchase order item not found" };
    }

    const item = itemRows[0] as any;
    
    if (item.used_quantity > 0) {
      return { available: false, availableQuantity: 0, message: "Item has already been used" };
    }

    return { available: true, availableQuantity: item.quantity, message: "Item is available" };
  } catch (error) {
    console.error(`[PO Usage] Error checking availability for PO ${poId}, Item ${itemId}:`, error);
    return { available: false, availableQuantity: 0, message: "Error checking availability" };
  }
}

/**
 * Gets the usage status of all items in a purchase order
 * @param poId - Purchase Order ID
 */
export async function getPOItemUsageStatus(poId: number) {
  try {
    return await poService.getPOItemUsageStatusService(poId);
  } catch (error) {
    console.error(`[PO Usage] Error getting usage status for PO ${poId}:`, error);
    throw error;
  }
}
