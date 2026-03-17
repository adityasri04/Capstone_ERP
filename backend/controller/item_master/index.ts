import { Router } from "express";
import asyncHandler from "express-async-handler";
import { 
  get_items_by_type, 
  get_item_by_id, 
  create_item, 
  update_item, 
  delete_item, 
  get_item_dependencies 
} from "./handler";

const router = Router();

// Basic item operations
router.get("/", asyncHandler(get_items_by_type));
router.post("/", asyncHandler(create_item));

// Individual item operations
router.get("/:id", asyncHandler(get_item_by_id));
router.put("/:id", asyncHandler(update_item));
router.delete("/:id", asyncHandler(delete_item));

// Item dependencies
router.get("/:id/dependencies", asyncHandler(get_item_dependencies));

export default router; 