import express from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";
import  preAuthorize  from "../../common/preAuthorize";
import { entities } from "../../constants/entities";
import { rights } from "../../constants/rights";

const router = express.Router();

// ------------- INVOICE_PAYMENTS ROUTES -------------  

// Create a new invoice
router.post(
  "/",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.CREATE.code),
  asyncHandler(handler.createInvoice)
);

// Get all invoices
router.get(
  "/",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.VIEW.code),
  asyncHandler(handler.getInvoices)
);

// Get a specific invoice
router.get(
  "/:id",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.VIEW.code),
  asyncHandler(handler.getInvoiceById)
);

// Get invoices by sales order
router.get(
  "/sales-order/:salesOrderId",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.VIEW.code),
  asyncHandler(handler.getInvoicesBySalesOrder)
);

// Update an invoice
router.put(
  "/:id",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.UPDATE.code),
  asyncHandler(handler.updateInvoice)
);

// Delete an invoice
router.delete(
  "/:id",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.DELETE.code),
  asyncHandler(handler.deleteInvoice)
);

// Update invoice E-way number
router.patch(
  "/:id/eway",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.UPDATE.code),
  asyncHandler(handler.updateInvoiceEwayNo)
);

// ------------- INVOICE_PAYMENTS ITEMS ROUTES -------------

// Create an invoice item
router.post(
  "/items",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.CREATE.code),
  asyncHandler(handler.createInvoiceItem)
);

// Get items for an invoice
router.get(
  "/:invoiceId/items",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.VIEW.code),
  asyncHandler(handler.getInvoiceItems)
);

// Update an invoice item
router.put(
  "/items/:id",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.UPDATE.code),
  asyncHandler(handler.updateInvoiceItem)
);

// Delete an invoice item
router.delete(
  "/items/:id",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.DELETE.code),
  asyncHandler(handler.deleteInvoiceItem)
);

// ------------- PAYMENT ROUTES -------------

// Create a payment
router.post(
  "/payments",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.CREATE.code),
  asyncHandler(handler.createPayment)
);

// Get payments for an invoice
router.get(
  "/:invoiceId/payments",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.VIEW.code),
  asyncHandler(handler.getPaymentsByInvoice)
);

// Update a payment
router.put(
  "/payments/:id",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.UPDATE.code),
  asyncHandler(handler.updatePayment)
);

// Delete a payment
router.delete(
  "/payments/:id",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.DELETE.code),
  asyncHandler(handler.deletePayment)
);

// Get payment summary for an invoice
router.get(
  "/:invoiceId/payments/summary",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.VIEW.code),
  asyncHandler(handler.getPaymentSummary)
);

// Get overdue invoices
router.get(
  "/overdue",
  preAuthorize(entities.INVOICE_PAYMENTS.code, rights.VIEW.code),
  asyncHandler(handler.getOverdueInvoices)
);

export default router;