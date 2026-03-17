import { Router } from "express";
import asyncHandler from "express-async-handler";
import { create_internal_consumables, get_internal_consumables, get_internal_consumables_by_id, update_internal_consumables, delete_internal_consumables, get_internal_consumables_dependencies } from "./handler";

const router = Router();

router.post("/", asyncHandler(create_internal_consumables));
router.get("/", asyncHandler(get_internal_consumables));
router.get("/:id", asyncHandler(get_internal_consumables_by_id));
router.get("/:id/dependencies", asyncHandler(get_internal_consumables_dependencies));
router.put("/:id", asyncHandler(update_internal_consumables));
router.delete("/:id", asyncHandler(delete_internal_consumables));

export default router; 