import { Router } from "express";
import asyncHandler from "express-async-handler";
import { create_semi_furnished_goods, get_semi_furnished_goods, get_semi_furnished_goods_by_id, update_semi_furnished_goods, delete_semi_furnished_goods, create_inward_entry, get_inward_entries, create_used_entry, get_used_entries, get_semi_furnished_goods_dependencies } from "./handler";

const router = Router();

router.post("/", asyncHandler(create_semi_furnished_goods));
router.get("/", asyncHandler(get_semi_furnished_goods));
router.get("/:id", asyncHandler(get_semi_furnished_goods_by_id));
router.get("/:id/dependencies", asyncHandler(get_semi_furnished_goods_dependencies));
router.put("/:id", asyncHandler(update_semi_furnished_goods));
router.delete("/:id", asyncHandler(delete_semi_furnished_goods));
router.post("/inward", asyncHandler(create_inward_entry));
router.get("/inward", asyncHandler(get_inward_entries));
router.post("/used", asyncHandler(create_used_entry));
router.get("/used", asyncHandler(get_used_entries));

export default router; 