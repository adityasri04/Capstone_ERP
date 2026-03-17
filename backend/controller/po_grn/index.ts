import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

const router = Router();

// GRN Routes
router.post("/", asyncHandler(handler.createGRN));
router.get("/:id", asyncHandler(handler.getGRNById));
router.put("/:id", asyncHandler(handler.updateGRN));

export default router;