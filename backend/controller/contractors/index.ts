// backend/controller/contractors/index.ts

import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";
import { contractorRouter as licencesRouter } from "../licences";

const router = Router();

router.get("/", asyncHandler(handler.getAllContractors));
router.post("/", asyncHandler(handler.createContractor));
router.get("/:id", asyncHandler(handler.getContractorById));
router.patch("/:id", asyncHandler(handler.updateContractor));
router.delete("/:id", asyncHandler(handler.deleteContractor)); // New DELETE route
router.patch("/:id/approve", asyncHandler(handler.approveContractor));

// History routes
router.get("/:contractorId/history", asyncHandler(handler.getHistoryForContractor));
router.post("/:contractorId/history", asyncHandler(handler.addHistoryRecord));

// Nested licence route
router.use("/:contractorId/licences", licencesRouter);

export default router;
