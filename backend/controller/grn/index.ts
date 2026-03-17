import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

const router = Router();

// GRN Routes
router.get("/", asyncHandler(handler.getAllGRNs));
router.post("/", asyncHandler(handler.createGRN));
router.get("/:id", asyncHandler(handler.getGRNById));
router.put("/:id", asyncHandler(handler.updateGRN));
router.delete("/:id", asyncHandler(handler.deleteGRN));
router.get("/inventory/:inventoryId", asyncHandler(handler.getGRNByInventoryId));

export default router;
