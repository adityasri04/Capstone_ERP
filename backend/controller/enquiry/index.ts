// backend/controller/enquiry/index.ts

import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

const router = Router();

// --- CORRECTED ROUTE ORDER ---
// Specific routes like '/closed' and '/search-items' must come before dynamic routes like '/:id'.
router.get("/closed", asyncHandler(handler.getClosedEnquiries));
router.get("/customer-details/:name", asyncHandler(handler.getCustomerDetails));
router.get("/search-items", asyncHandler(handler.searchItems));


// --- Main enquiry routes ---
router.get("/", asyncHandler(handler.getAllEnquiries));
router.post("/", asyncHandler(handler.createEnquiry));
router.get("/:id", asyncHandler(handler.getEnquiryById)); // This now comes after the specific routes
router.patch("/:id", asyncHandler(handler.updateEnquiry));
router.patch("/:id/status", asyncHandler(handler.updateEnquiryStatus));
router.post("/:enquiryId/items", asyncHandler(handler.addItemToEnquiry));
router.delete("/:enquiryId/items/:itemId", asyncHandler(handler.deleteEnquiryItem));
router.delete("/:id", asyncHandler(handler.deleteEnquiry));
router.get("/:enquiryId/items/:itemId", asyncHandler(handler.getEnquiryItemById));
router.patch("/:enquiryId/items/:itemId", asyncHandler(handler.updateEnquiryItem));

export default router;
