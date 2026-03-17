import db from "./db";

export interface ItemDependencies {
  itemCode: string;
  dependencies: any[];
  dependencyCount: number;
}

/**
 * Get dependencies for an item master record
 */
export async function getItemMasterDependencies(
  itemId: string | number, 
  itemType: number,
  tableName: string = "item_master"
): Promise<ItemDependencies> {
  // Get the item_code for this item
  const [itemRows] = await db.query(
    `SELECT * FROM ${tableName} WHERE item_id = ? AND item_type = ?`,
    [itemId, itemType]
  );
  
  if (!itemRows || (itemRows as any[]).length === 0) {
    throw new Error("Item not found");
  }
  
  const itemCode = (itemRows as any[])[0].item_code;
  
  // Get related inventory records
  const [inventoryRows] = await db.query(
    "SELECT * FROM inventory WHERE item_code = ?",
    [itemCode]
  );

  // Get related vendor item records (items linked to vendors)
  const [vendorItemRows] = await db.query(
    "SELECT * FROM item WHERE item_code = ?",
    [itemCode]
  );

  // Get related BOM records
  const [bomRows] = await db.query(
    "SELECT * FROM bom_product_items WHERE item_master_id = ? OR rm_pm_item_id = ?",
    [itemId, itemId]
  );
  
  return {
    itemCode,
    // Combine all dependency rows. We keep it generic because callers only use the count
    dependencies: ([...(inventoryRows as any[]), ...(vendorItemRows as any[]), ...(bomRows as any[])]) as any[],
    dependencyCount: (inventoryRows as any[]).length + (vendorItemRows as any[]).length + (bomRows as any[]).length
  };
}

/**
 * Safely delete an item master record with optional cascade delete
 */
export async function deleteItemMasterRecord(
  itemId: string | number, 
  itemType: number,
  cascade: boolean = false,
  tableName: string = "item_master"
): Promise<void> {
  // First, get the item_code for this item
  const [itemRows] = await db.query(
    `SELECT * FROM ${tableName} WHERE item_id = ? AND item_type = ?`,
    [itemId, itemType]
  );
  
  if (!itemRows || (itemRows as any[]).length === 0) {
    throw new Error("Item not found");
  }
  
  const itemCode = (itemRows as any[])[0].item_code;
  
  // Count related rows in inventory, vendor items, and BOM tables
  const [inventoryCountRows] = await db.query(
    "SELECT COUNT(*) as count FROM inventory WHERE item_code = ?",
    [itemCode]
  );
  const [vendorItemCountRows] = await db.query(
    "SELECT COUNT(*) as count FROM item WHERE item_code = ?",
    [itemCode]
  );
  const [bomCountRows] = await db.query(
    "SELECT COUNT(*) as count FROM bom_product_items WHERE item_master_id = ? OR rm_pm_item_id = ?",
    [itemId, itemId]
  );

  const inventoryCount = (inventoryCountRows as any[])[0]?.count || 0;
  const vendorItemCount = (vendorItemCountRows as any[])[0]?.count || 0;
  const bomCount = (bomCountRows as any[])[0]?.count || 0;
  const totalCount = inventoryCount + vendorItemCount + bomCount;

  if (cascade) {
    // Always delete BOM references that point at this item (as product or component)
    if (bomCount > 0) {
      await db.query(
        "DELETE FROM bom_product_items WHERE item_master_id = ? OR rm_pm_item_id = ?",
        [itemId, itemId]
      );
      console.log(`Deleted ${bomCount} BOM references for item_id: ${itemId}`);
    }

    if (totalCount > 0) {
      // Delete related records first, respecting FK order (child tables first)
      if (inventoryCount > 0) {
        await db.query("DELETE FROM inventory WHERE item_code = ?", [itemCode]);
        console.log(`Deleted ${inventoryCount} inventory records for item_code: ${itemCode}`);
      }
      if (vendorItemCount > 0) {
        await db.query("DELETE FROM item WHERE item_code = ?", [itemCode]);
        console.log(`Deleted ${vendorItemCount} vendor item records for item_code: ${itemCode}`);
      }
    }
  } else if (totalCount > 0) {
    const dependencyDetails = [];
    if (inventoryCount > 0) dependencyDetails.push(`${inventoryCount} inventory records`);
    if (vendorItemCount > 0) dependencyDetails.push(`${vendorItemCount} vendor item records`);
    if (bomCount > 0) dependencyDetails.push(`${bomCount} BOM references`);
    
    throw new Error(
      `Cannot delete item. It has ${totalCount} related records (${dependencyDetails.join(', ')}). Use cascade=true to delete related records first.`
    );
  }
  
  // If no dependencies or cascade delete was successful, proceed with deletion
  await db.query(`DELETE FROM ${tableName} WHERE item_id = ? AND item_type = ?`, [itemId, itemType]);
}
