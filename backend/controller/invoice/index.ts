import { Router } from "express";
import { createInvoice, getInvoices, getInvoiceById, updateInvoice, deleteInvoice, updateInvoiceEwayNo, recalculateInvoiceTotal } from "./handler";
import authMiddleware from "../../common/authMiddleware";

const router = Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Invoice routes
router.post("/", createInvoice);
router.get("/", getInvoices);
router.get("/:id", getInvoiceById);
router.put("/:id", updateInvoice);
router.delete("/:id", deleteInvoice);

// Add new routes for E-way number update and total recalculation
router.patch("/:id/eway", updateInvoiceEwayNo);
router.post("/:id/recalculate-total", recalculateInvoiceTotal);

export default router;
