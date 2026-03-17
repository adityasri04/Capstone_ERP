import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

const router = Router();

router.get("/", asyncHandler(handler.getAllSalesOrders));
router.get("/:id", asyncHandler(handler.getSalesOrderById));
router.post("/", asyncHandler(handler.createSalesOrder));
router.put("/:id", asyncHandler(handler.updateSalesOrder));
router.delete("/:id", asyncHandler(handler.deleteSalesOrder));
router.post("/:id/close", asyncHandler(handler.closeSalesOrder));
// Add new routes for GST update and total recalculation
router.patch("/:id/gst", asyncHandler(handler.updateSalesOrderGst));
router.post("/:id/recalculate-total", asyncHandler(handler.recalculateSalesOrderTotal));

router.post("/pushtoquality", asyncHandler(handler.pushToQuality));
router.post("/pushtoinstallation", asyncHandler(handler.pushToInstallation));

export default router;


