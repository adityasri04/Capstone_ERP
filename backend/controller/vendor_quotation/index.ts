import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

// This router will handle routes like / and will be nested under /vendors/:vendorId/quotations
const router = Router({ mergeParams: true }); // IMPORTANT: mergeParams is needed to access :vendorId

router.get("/", asyncHandler(handler.getQuotationsForVendor));
router.post("/", asyncHandler(handler.createQuotationForVendor));
router.put("/:quotationId", asyncHandler(handler.updateQuotation)); // New route for updating

export default router;