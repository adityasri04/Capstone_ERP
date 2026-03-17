import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

const router = Router({ mergeParams: true }); // mergeParams is essential for nested routes

router.get("/", asyncHandler(handler.getItemsForVendor));
router.post("/", asyncHandler(handler.createItemForVendor));

export default router;