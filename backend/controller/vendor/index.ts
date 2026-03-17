// FILE: backend/controller/vendor/index.ts

import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";
import quotationsRouter from "../vendor_quotation"; // Adjust the path if needed
import itemsRouter from "../vendor_items";
// --- THIS IS THE FIX ---
// We now use a named import to get the specific 'vendorRouter' from the licences module.
import { vendorRouter as licencesRouter } from "../licences";

const router = Router();

router.get("/", asyncHandler(handler.get_all_vendors));
router.get("/:id", asyncHandler(handler.get_vendor_by_id));
router.post("/", asyncHandler(handler.create_vendor));
router.patch("/:id", asyncHandler(handler.update_vendor)); // Note: Should probably be PUT for full updates
router.delete("/:id", asyncHandler(handler.delete_vendor));
router.patch("/:id/approve", asyncHandler(handler.approve_vendor));

// Nested Routes
router.use("/:vendorId/quotations", quotationsRouter);  
router.use("/:vendorId/items", itemsRouter);
router.use("/:vendorId/licences", licencesRouter); // This now correctly uses the imported vendorRouter

export default router;
