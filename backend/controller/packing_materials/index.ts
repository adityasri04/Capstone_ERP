import { Router } from "express";
import asyncHandler from "express-async-handler";
import { create_packing_material, get_packing_materials, get_packing_material_by_id, update_packing_material, delete_packing_material, get_packing_material_dependencies } from "./handler";
import { create_packing_material_used_entry, get_packing_material_used_entries } from "./handler";
import { create_packing_material_disposed_entry, get_packing_material_disposed_entries } from "./handler";

const router = Router();

router.post("/", asyncHandler(create_packing_material));
router.get("/", asyncHandler(get_packing_materials));
router.post("/used", asyncHandler(create_packing_material_used_entry));
router.get("/used", asyncHandler(get_packing_material_used_entries));
router.post("/disposed", asyncHandler(create_packing_material_disposed_entry));
router.get("/disposed", asyncHandler(get_packing_material_disposed_entries));
router.get("/:id", asyncHandler(get_packing_material_by_id));
router.get("/:id/dependencies", asyncHandler(get_packing_material_dependencies));
router.put("/:id", asyncHandler(update_packing_material));
router.delete("/:id", asyncHandler(delete_packing_material));

export default router; 