import { Router } from "express";
import { createInvoiceItem, getInvoiceItems, getInvoiceItemById, updateInvoiceItem, deleteInvoiceItem } from "./handler";
import authMiddleware from "../../common/authMiddleware";

const router = Router();
router.use(authMiddleware);
router.post("/", createInvoiceItem);
router.get("/", getInvoiceItems);
router.get("/:id", getInvoiceItemById);
router.put("/:id", updateInvoiceItem);
router.delete("/:id", deleteInvoiceItem);

export default router;
