// backend/controller/quotations/index.ts

import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

const router = Router();

router.get("/", asyncHandler(handler.getAllQuotations));
router.post("/", asyncHandler(handler.createQuotation));
router.get("/:id", asyncHandler(handler.getQuotationById));
router.get("/:id/with-sales-order", asyncHandler(handler.getQuotationWithSalesOrderInfo));
router.patch("/:id", asyncHandler(handler.updateQuotation)); // Assuming you have this from edit page
router.patch("/:id/status", asyncHandler(handler.updateQuotationStatus));
router.delete("/:id", asyncHandler(handler.deleteQuotation));
// --- Routes for managing items within a quotation ---
router.post("/:id/items", asyncHandler(handler.addItemToQuotation));
router.patch("/:id/gst", asyncHandler(handler.updateQuotationGst));
// --- New Routes for Getting and Updating a Single Item ---
router.get("/:quotationId/items/:itemId", asyncHandler(handler.getQuotationItemById));
router.patch("/:quotationId/items/:itemId", asyncHandler(handler.updateQuotationItem));

router.delete("/:id/items/:itemId", asyncHandler(handler.deleteQuotationItem));

export default router;
