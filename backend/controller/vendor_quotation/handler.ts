import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses"; // Assuming you have this

/**
 * Handles the request to get all quotations for a specific vendor.
 */
export async function getQuotationsForVendor(req: Request, res: Response, next: NextFunction) {
  try {
    const vendorId = Number(req.params.vendorId);
    if (isNaN(vendorId)) {
      // --- THIS IS THE FIX ---
      // Send the response without the 'return' keyword.
      res.status(400).send({ message: "Invalid vendor ID." });
    } else {
      const quotations = await service.getQuotationsForVendorService(vendorId);
      res.send(getSuccess(quotations));
    }
  } catch (err) {
    next(err);
  }
}

/**
 * Handles the request to create a new quotation for a specific vendor.
 */
export async function createQuotationForVendor(req: Request, res: Response, next: NextFunction) {
  try {
    const vendorId = Number(req.params.vendorId);
    if (isNaN(vendorId)) {
      // --- THIS IS THE FIX ---
      res.status(400).send({ message: "Invalid vendor ID." });
    } else {
      await service.createQuotationForVendorService(vendorId, req.body);
      res.send(getSuccess("Quotation created successfully."));
    }
  } catch (err) {
    next(err);
  }
}

/**
 * Handles the request to update an existing quotation.
 */
export async function updateQuotation(req: Request, res: Response, next: NextFunction) {
  try {
    const vendorId = Number(req.params.vendorId);
    const quotationId = Number(req.params.quotationId);
    if (isNaN(vendorId) || isNaN(quotationId)) {
      // --- THIS IS THE FIX ---
      res.status(400).send({ message: "Invalid vendor or quotation ID." });
    } else {
      await service.updateQuotationService(vendorId, quotationId, req.body);
      res.send(getSuccess("Quotation updated successfully."));
    }
  } catch (err) {
    next(err);
  }
}