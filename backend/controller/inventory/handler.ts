import { Request, Response } from "express";
import { 
  getInventory,
  addInventory,
  getBatchesForItem,
  getAvailableItemsForUsed,
  addUsedEntry,
  getUsedEntries,
  addInwardEntry,
  getInwardEntries,
  getPackedGoodsUsed,
  getPackedGoodsInward,
  addPackedGoodsInward,
  addPackedGoodsUsed,
  getAvailableItemsForDisposed,
  deleteInventoryEntry,
  getInventoryEntryById,
  updateInventoryEntry,
  deleteInventoryByBatch,
  getClosingStock,
  addDisposedEntry,
  getDisposedEntries,
  updateDisposedEntry,
  checkInventoryDependencies,
  getPreviouslyUsedPOItems
} from "./service";

// Get inventory with optional filters
export async function get_inventory(req: Request, res: Response) {
  try {
    const { item_type_id, inventory_type_id } = req.query;
    const filters = { item_type_id: item_type_id as string, inventory_type_id: inventory_type_id as string };
    
    console.log(`[Backend] get_inventory called with filters:`, filters);
    const rows = await getInventory(filters);
    console.log(`[Backend] get_inventory returning ${(rows as any[]).length} rows`);
    console.log(`[Backend] Sample row:`, (rows as any[])[0]);
    
    res.json({ payload: rows });
  } catch (err) {
    console.error("Error in get_inventory:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Add inventory entry
export async function add_inventory(req: Request, res: Response) {
  try {
    const data = req.body;
    console.log("Received data:", data);
    
    const result = await addInventory(data);
    res.json({ success: true, message: "Inventory entry added successfully" });
  } catch (err) {
    console.error("Error in add_inventory:", err);
    res.status(500).json({ success: false, message: String(err), error: err });
  }
}

// Get batches for a specific item
export async function get_batches_for_item(req: Request, res: Response): Promise<void> {
  try {
    const { item_code, item_type_id } = req.query;
    
    if (!item_code || !item_type_id) {
      res.status(400).json({ success: false, message: 'item_code and item_type_id are required' });
      return;
    }
    
    const batches = await getBatchesForItem(item_code as string, item_type_id as string);
    res.json({ payload: batches });
  } catch (err) {
    console.error("Error in get_batches_for_item:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Get available items for used (inward > used)
export async function get_available_items_for_used(req: Request, res: Response): Promise<void> {
  try {
    const { item_type_id } = req.query;
    
    if (!item_type_id) {
      res.status(400).json({ success: false, message: 'item_type_id is required' });
      return;
    }
    
    const rows = await getAvailableItemsForUsed(item_type_id as string);
    res.json({ payload: rows });
  } catch (err) {
    console.error("Error in get_available_items_for_used:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Get available items for disposed (closing stock > 0)
export async function get_available_items_for_disposed(req: Request, res: Response): Promise<void> {
  try {
    const { item_type_id } = req.query;
    if (!item_type_id) {
      res.status(400).json({ success: false, message: 'item_type_id is required' });
      return;
    }
    const rows = await getAvailableItemsForDisposed(item_type_id as string);
    res.json({ payload: rows });
  } catch (err) {
    console.error("Error in get_available_items_for_disposed:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Add used entry for any item type
export async function add_used_entry(req: Request, res: Response) {
  try {
    const data = req.body;
    const { item_type_id } = req.params;
    
    if (!item_type_id) {
      res.status(400).json({ success: false, message: 'item_type_id is required' });
      return;
    }
    
    console.log(`Received used data for item_type_id ${item_type_id}:`, data);
    
    const result = await addUsedEntry(data, item_type_id);
    const insertedId = (result as any)?.insertId;
    
    res.json({ 
      success: true, 
      message: `Used entry added successfully for item type ${item_type_id}`, 
      id: insertedId 
    });
  } catch (err) {
    console.error("Error in add_used_entry:", err);
    res.status(500).json({ success: false, message: String(err), error: err });
  }
}

// Add inward entry for any item type
export async function add_inward_entry(req: Request, res: Response) {
  try {
    const data = req.body;
    const { item_type_id } = req.params;
    
    if (!item_type_id) {
      res.status(400).json({ success: false, message: 'item_type_id is required' });
      return;
    }
    
    console.log(`Received inward data for item_type_id ${item_type_id}:`, data);
    
    const result = await addInwardEntry(data, item_type_id);
    const insertedId = (result as any)?.insertId;
    
    res.json({ 
      success: true, 
      message: `Inward entry added successfully for item type ${item_type_id}`, 
      id: insertedId 
    });
  } catch (err) {
    console.error("Error in add_inward_entry:", err);
    res.status(500).json({ success: false, message: String(err), error: err });
  }
}

// Get inward entries for a specific item type
export async function get_inward_entries(req: Request, res: Response) {
  try {
    const { item_type_id } = req.params;
    
    if (!item_type_id) {
      res.status(400).json({ success: false, message: 'item_type_id is required' });
      return;
    }
    
    const rows = await getInwardEntries(item_type_id);
    res.json({ payload: rows });
  } catch (err) {
    console.error("Error in get_inward_entries:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Get used entries for a specific item type
export async function get_used_entries(req: Request, res: Response) {
  try {
    const { item_type_id } = req.params;
    
    if (!item_type_id) {
      res.status(400).json({ success: false, message: 'item_type_id is required' });
      return;
    }
    
    const rows = await getUsedEntries(item_type_id);
    res.json({ payload: rows });
  } catch (err) {
    console.error("Error in get_used_entries:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Get packed goods used entries
export async function get_packed_goods_used(req: Request, res: Response) {
  try {
    const rows = await getPackedGoodsUsed();
    res.json({ payload: rows });
  } catch (err) {
    console.error("Error in get_packed_goods_used:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Get packed goods inward entries
export async function get_packed_goods_inward(req: Request, res: Response) {
  try {
    const rows = await getPackedGoodsInward();
    res.json({ payload: rows });
  } catch (err) {
    console.error("Error in get_packed_goods_inward:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Add packed goods inward entry
export async function add_packed_goods_inward(req: Request, res: Response) {
  try {
    const data = req.body;
    console.log("Received packed goods inward data:", data);
    
    await addPackedGoodsInward(data);
    res.json({ success: true, message: "Packed goods inward entry added successfully" });
  } catch (err) {
    console.error("Error in add_packed_goods_inward:", err);
    res.status(500).json({ success: false, message: String(err), error: err });
  }
}

// Add packed goods used entry
export async function add_packed_goods_used(req: Request, res: Response) {
  try {
    const data = req.body;
    console.log("Received packed goods used data:", data);
    
    await addPackedGoodsUsed(data);
    res.json({ success: true, message: "Packed goods used entry added successfully" });
  } catch (err) {
    console.error("Error in add_packed_goods_used:", err);
    res.status(500).json({ success: false, message: String(err), error: err });
  }
}

// Delete inventory entry by ID
export async function delete_inventory_entry(req: Request, res: Response) {
  try {
    const { id } = req.params;
    
    if (!id) {
      res.status(400).json({ success: false, message: 'ID is required' });
      return;
    }
    
    const result = await deleteInventoryEntry(id);
    const affectedRows = (result as any).affectedRows;
    
    if (affectedRows > 0) {
      res.json({ success: true, message: "Entry deleted successfully" });
    } else {
      res.status(404).json({ success: false, message: "Entry not found" });
    }
  } catch (err) {
    console.error("Error in delete_inventory_entry:", err);
    
    // Check if it's a foreign key constraint error
    if ((err as any).code === 'ER_ROW_IS_REFERENCED_2') {
      res.status(409).json({ 
        success: false, 
        message: "Cannot delete this entry because it is referenced by other records. Please delete the dependent records first.",
        error: "Foreign key constraint violation"
      });
    } else {
      res.status(500).json({ 
        success: false, 
        message: String(err), 
        error: err 
      });
    }
  }
}

// Check inventory entry dependencies
export async function check_inventory_dependencies(req: Request, res: Response) {
  try {
    const { id } = req.params;
    
    if (!id) {
      res.status(400).json({ success: false, message: 'ID is required' });
      return;
    }
    
    const dependencies = await checkInventoryDependencies(id);
    res.json({ success: true, payload: dependencies });
  } catch (err) {
    console.error("Error in check_inventory_dependencies:", err);
    res.status(500).json({ success: false, message: String(err), error: err });
  }
}

// Get inventory entry by ID
export async function get_inventory_entry_by_id(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { item_type_id } = req.query;
    
    if (!id) {
      res.status(400).json({ success: false, message: 'Entry ID is required' });
      return;
    }
    
    if (!item_type_id) {
      res.status(400).json({ success: false, message: 'item_type_id is required' });
      return;
    }
    
    const rows = await getInventoryEntryById(id, item_type_id as string);
    
    if (!rows || (rows as any[]).length === 0) {
      res.status(404).json({ success: false, message: 'Entry not found' });
      return;
    }
    
    res.json({ payload: (rows as any[])[0] });
  } catch (err) {
    console.error("Error in get_inventory_entry_by_id:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Delete inventory entries by batch
export async function delete_inventory_by_batch(req: Request, res: Response) {
  try {
    const { item_type_id, self_batch_no } = req.query as { item_type_id?: string; self_batch_no?: string };
    
    if (!item_type_id || !self_batch_no) {
      res.status(400).json({ success: false, message: 'item_type_id and self_batch_no are required' });
      return;
    }
    
    const result = await deleteInventoryByBatch(item_type_id, self_batch_no);
    const affectedRows = (result as any).affectedRows || 0;
    
    res.json({ success: true, message: `Deleted ${affectedRows} entries for batch ${self_batch_no}` });
  } catch (err) {
    console.error("Error in delete_inventory_by_batch:", err);
    res.status(500).json({ success: false, message: String(err), error: err });
  }
}

// Update inventory entry
export async function update_inventory_entry(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = req.body;
    
    if (!id) {
      res.status(400).json({ success: false, message: 'Entry ID is required' });
      return;
    }
    
    console.log(`[Backend] Updating inventory entry ${id}:`, data);
    
    const updatedEntry = await updateInventoryEntry(id, data);
    console.log(`[Backend] Update completed. Updated entry:`, updatedEntry);
    
    res.json({ 
      success: true, 
      message: 'Entry updated successfully', 
      payload: updatedEntry 
    });
  } catch (err) {
    console.error("Error in update_inventory_entry:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Get closing stock (grouped by batch, formula-based)
export async function get_closing_stock(req: Request, res: Response) {
  try {
    const { item_type_id } = req.params;
    const { self_batch_no } = req.query;
    
    if (!item_type_id) {
      res.status(400).json({ success: false, message: 'item_type_id is required' });
      return;
    }
    
    const result = await getClosingStock(item_type_id, self_batch_no as string);
    res.json({ payload: result });
  } catch (err) {
    console.error("Error in get_closing_stock:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Add disposed entry for any item type
export async function add_disposed_entry(req: Request, res: Response) {
  try {
    const data = req.body;
    const { item_type_id } = req.params;
    
    if (!item_type_id) {
      res.status(400).json({ success: false, message: 'item_type_id is required' });
      return;
    }
    
    console.log(`Received disposed data for item_type_id ${item_type_id}:`, data);
    
    const result = await addDisposedEntry(data, item_type_id);
    res.json({ success: true, message: "Disposed entry added successfully" });
  } catch (err) {
    console.error("Error in add_disposed_entry:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Get disposed entries for any item type
export async function get_disposed_entries(req: Request, res: Response) {
  try {
    const { item_type_id } = req.params;
    
    if (!item_type_id) {
      res.status(400).json({ success: false, message: 'item_type_id is required' });
      return;
    }
    
    const rows = await getDisposedEntries(item_type_id);
    res.json({ payload: rows });
  } catch (err) {
    console.error("Error in get_disposed_entries:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Update disposed entry
export async function update_disposed_entry(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = req.body;
    
    if (!id) {
      res.status(400).json({ success: false, message: 'id is required' });
      return;
    }
    
    console.log(`Received update data for disposed entry ${id}:`, data);
    
    const result = await updateDisposedEntry(id, data);
    res.json({ success: true, message: "Disposed entry updated successfully", payload: result });
  } catch (err) {
    console.error("Error in update_disposed_entry:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}

// Get previously used purchase order items
export async function get_used_po_items(req: Request, res: Response) {
  try {
    const { purchase_order_id, item_type_id } = req.query;
    
    if (!purchase_order_id || !item_type_id) {
      res.status(400).json({ 
        success: false, 
        message: "purchase_order_id and item_type_id are required" 
      });
      return;
    }
    
    console.log(`[Backend] get_used_po_items called with purchase_order_id: ${purchase_order_id}, item_type_id: ${item_type_id}`);
    const usedItems = await getPreviouslyUsedPOItems(Number(purchase_order_id), Number(item_type_id));
    console.log(`[Backend] get_used_po_items returning ${(usedItems as any[]).length} used items`);
    
    res.json({ payload: usedItems });
  } catch (err) {
    console.error("Error in get_used_po_items:", err);
    res.status(500).json({ success: false, message: String(err) });
  }
}