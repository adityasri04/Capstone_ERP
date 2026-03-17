import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

const router = Router();

router.get("/", asyncHandler(handler.getAllClosedOrders));
router.get("/:id", asyncHandler(handler.getClosedOrderById));

export default router;


