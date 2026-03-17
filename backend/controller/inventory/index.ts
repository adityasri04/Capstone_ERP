import { Router } from "express";
import asyncHandler from "express-async-handler";
import { 
  get_inventory, 
  add_inventory, 
  get_batches_for_item, 
  get_packed_goods_used, 
  get_packed_goods_inward, 
  add_packed_goods_inward, 
  add_packed_goods_used, 
  get_available_items_for_used, 
  get_available_items_for_disposed,
  add_used_entry, 
  get_used_entries, 
  add_inward_entry, 
  get_inward_entries, 
  delete_inventory_entry, 
  get_inventory_entry_by_id, 
  update_inventory_entry, 
  delete_inventory_by_batch, 
  get_closing_stock,
  add_disposed_entry,
  get_disposed_entries,
  update_disposed_entry,
  check_inventory_dependencies,
  get_used_po_items
} from "./handler";

const router = Router();

// Basic inventory operations
router.get("/", asyncHandler(get_inventory));
router.post("/", asyncHandler(add_inventory));

// Batch operations
router.get("/batches", asyncHandler(get_batches_for_item));

// Packed goods operations
router.get("/packed_goods/used", asyncHandler(get_packed_goods_used));
router.get("/packed_goods/inward", asyncHandler(get_packed_goods_inward));
router.post("/packed_goods/inward", asyncHandler(add_packed_goods_inward));
router.post("/packed_goods/used", asyncHandler(add_packed_goods_used));

// Available items for used
router.get("/available_items_for_used", asyncHandler(get_available_items_for_used));
// Available items for disposed
router.get("/available_items_for_disposed", asyncHandler(get_available_items_for_disposed));
// Previously used purchase order items
router.get("/used-po-items", asyncHandler(get_used_po_items));

// Generic routes for all inventory types
router.post("/used/:item_type_id", asyncHandler(add_used_entry));
router.get("/used/:item_type_id", asyncHandler(get_used_entries));

router.post("/inward/:item_type_id", asyncHandler(add_inward_entry));
router.get("/inward/:item_type_id", asyncHandler(get_inward_entries));

// Disposed routes for all inventory types
router.post("/disposed/:item_type_id", asyncHandler(add_disposed_entry));
router.get("/disposed/:item_type_id", asyncHandler(get_disposed_entries));
router.put("/disposed/:id", asyncHandler(update_disposed_entry));

// Closing stock (grouped by batch, formula-based)
router.get("/closing_stock/:item_type_id", asyncHandler(get_closing_stock));

// Individual inventory entry operations
router.delete("/by-batch", asyncHandler(delete_inventory_by_batch));
router.get("/:id", asyncHandler(get_inventory_entry_by_id));
router.get("/:id/dependencies", asyncHandler(check_inventory_dependencies));
router.put("/:id", asyncHandler(update_inventory_entry));
router.delete("/:id", asyncHandler(delete_inventory_entry));

export default router; 