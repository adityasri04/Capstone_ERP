import { Router } from "express";
import asyncHandler from "express-async-handler";
import { create_raw_material, get_raw_materials, get_raw_material_by_id, update_raw_material, delete_raw_material, create_used_entry, get_used_entries, get_raw_material_dependencies } from "./handler";

const router = Router();

router.post("/", asyncHandler(create_raw_material));
router.get("/", asyncHandler(get_raw_materials));
router.get("/:id", asyncHandler(get_raw_material_by_id));
router.get("/:id/dependencies", asyncHandler(get_raw_material_dependencies));
router.put("/:id", asyncHandler(update_raw_material));
router.delete("/:id", asyncHandler(delete_raw_material));
router.post("/used", asyncHandler(create_used_entry));
router.get("/used", asyncHandler(get_used_entries));

export default router; 