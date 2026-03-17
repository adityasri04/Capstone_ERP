import { Router } from "express";
import asyncHandler from "express-async-handler";
import { create_sub_assembly_goods, get_sub_assembly_goods, get_sub_assembly_goods_by_id, update_sub_assembly_goods, delete_sub_assembly_goods, get_sub_assembly_goods_dependencies } from "./handler";
import { create_sub_assembly_goods_inward, get_sub_assembly_goods_inward } from "./handler";

const router = Router();

router.post("/", asyncHandler(create_sub_assembly_goods));
router.get("/", asyncHandler(get_sub_assembly_goods));
router.get("/:id", asyncHandler(get_sub_assembly_goods_by_id));
router.get("/:id/dependencies", asyncHandler(get_sub_assembly_goods_dependencies));
router.put("/:id", asyncHandler(update_sub_assembly_goods));
router.delete("/:id", asyncHandler(delete_sub_assembly_goods));
router.post("/inward", asyncHandler(create_sub_assembly_goods_inward));
router.get("/inward", asyncHandler(get_sub_assembly_goods_inward));

export default router; 