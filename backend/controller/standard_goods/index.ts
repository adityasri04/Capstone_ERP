import { Router } from "express";
import asyncHandler from "express-async-handler";
import { create_standard_goods, get_standard_goods, get_standard_goods_by_id, delete_standard_goods, update_standard_goods, get_standard_goods_dependencies } from "./handler";

const router = Router();

router.post("/", asyncHandler(create_standard_goods));
router.get("/", asyncHandler(get_standard_goods));
router.get("/:id", asyncHandler(get_standard_goods_by_id));
router.get("/:id/dependencies", asyncHandler(get_standard_goods_dependencies));
router.delete("/:id", asyncHandler(delete_standard_goods));
router.put("/:id", asyncHandler(update_standard_goods));

export default router; 