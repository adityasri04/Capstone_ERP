import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

/**
 * Handles request to get all items for a specific vendor.
 */
export async function getItemsForVendor(req: Request, res: Response, next: NextFunction) {
  try {
    const vendorId = Number(req.params.vendorId);
    if (isNaN(vendorId)) {
      res.status(400).send({ message: "Invalid vendor ID." });
    } else {
      const items = await service.getItemsForVendorService(vendorId);
      res.send(getSuccess(items));
    }
  } catch (err) {
    next(err);
  }
}

/**
 * Handles request to create a new item for a specific vendor.
 */
export async function createItemForVendor(req: Request, res: Response, next: NextFunction) {
  try {
    const vendorId = Number(req.params.vendorId);
    if (isNaN(vendorId)) {
      res.status(400).send({ message: "Invalid vendor ID." });
    } else {
      await service.createItemForVendorService(vendorId, req.body);
      res.send(getSuccess("Item added successfully."));
    }
  } catch (err) {
    next(err);
  }
}