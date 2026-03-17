import { Request, Response } from "express";
import { 
  getItemsByType, 
  getItemById, 
  createItem, 
  updateItem, 
  deleteItem, 
  getItemDependencies 
} from "./service";

// Get items by type
export async function get_items_by_type(req: Request, res: Response): Promise<void> {
  try {
    const item_type = parseInt(req.query.item_type as string);
    
    console.log(`[Backend] get_items_by_type called with item_type: ${item_type}`);
    
    if (isNaN(item_type)) {
      console.log(`[Backend] Invalid item_type: ${req.query.item_type}`);
      res.status(400).json({ success: false, error: "item_type is required and must be a number" });
      return;
    }
    
    const items = await getItemsByType(item_type);
    console.log(`[Backend] Found ${items.length} items for item_type: ${item_type}`);
    console.log(`[Backend] Items:`, items);
    res.json({ success: true, payload: items });
  } catch (err) {
    console.error("Error in get_items_by_type:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Get item by ID
export async function get_item_by_id(req: Request, res: Response): Promise<void> {
  try {
    const item_id = parseInt(req.params.id);
    
    if (isNaN(item_id)) {
      res.status(400).json({ success: false, error: "id must be a number" });
      return;
    }
    
    const item = await getItemById(item_id);
    
    if (!item) {
      res.status(404).json({ success: false, error: "Item not found" });
      return;
    }
    
    res.json({ success: true, payload: item });
  } catch (err) {
    console.error("Error in get_item_by_id:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Create new item
export async function create_item(req: Request, res: Response): Promise<void> {
  try {
    const data = req.body;
    
    if (!data || Object.keys(data).length === 0) {
      res.status(400).json({ success: false, error: "Request body is required" });
      return;
    }
    
    const result = await createItem(data);
    res.json({ success: true, message: "Item created successfully", id: (result as any)?.insertId });
  } catch (err) {
    console.error("Error in create_item:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Update existing item
export async function update_item(req: Request, res: Response): Promise<void> {
  try {
    const item_id = parseInt(req.params.id);
    
    if (isNaN(item_id)) {
      res.status(400).json({ success: false, error: "id must be a number" });
      return;
    }
    
    const data = req.body;
    
    if (!data || Object.keys(data).length === 0) {
      res.status(400).json({ success: false, error: "Request body is required" });
      return;
    }
    
    await updateItem(item_id, data);
    res.json({ success: true, message: "Item updated successfully" });
  } catch (err) {
    console.error("Error in update_item:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Get item dependencies
export async function get_item_dependencies(req: Request, res: Response): Promise<void> {
  try {
    const item_id = parseInt(req.params.id);
    
    if (isNaN(item_id)) {
      res.status(400).json({ success: false, error: "id must be a number" });
      return;
    }
    
    const dependencies = await getItemDependencies(item_id);
    res.json({ success: true, payload: dependencies });
  } catch (err) {
    console.error("Error in get_item_dependencies:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Delete item with optional cascade
export async function delete_item(req: Request, res: Response): Promise<void> {
  try {
    const item_id = parseInt(req.params.id);
    
    if (isNaN(item_id)) {
      res.status(400).json({ success: false, error: "id must be a number" });
      return;
    }
    
    const { cascade } = req.query;
    
    // Convert cascade query parameter to boolean
    const shouldCascade = cascade === 'true' || cascade === '1';
    
    await deleteItem(item_id, shouldCascade);
    
    if (shouldCascade) {
      res.json({ success: true, message: "Item and related inventory records deleted successfully" });
    } else {
      res.json({ success: true, message: "Item deleted successfully" });
    }
  } catch (err) {
    console.error("Error in delete_item:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
} 