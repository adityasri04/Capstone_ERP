// backend/controller/enquiry/handler.ts

import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

// ... (keep getAllEnquiries, getEnquiryById, createEnquiry, updateEnquiryStatus)

export async function getAllEnquiries(req: Request, res: Response, next: NextFunction) {
    try {
        const enquiries = await service.getAllEnquiriesService();
        res.send(getSuccess(enquiries));
    } catch (err) {
        next(err);
    }
}

export async function getEnquiryById(req: Request, res: Response, next: NextFunction) {
    try {
        const enquiry = await service.getEnquiryByIdService(Number(req.params.id));
        res.send(getSuccess(enquiry));
    } catch (err) {
        next(err);
    }
}

export async function createEnquiry(req: Request, res: Response, next: NextFunction) {
    try {
        const result = await service.createEnquiryService(req.body);
        res.status(201).send(getSuccess(result, "Enquiry created successfully."));
    } catch (err) {
        next(err);
    }
}

export async function updateEnquiryStatus(req: Request, res: Response, next: NextFunction) {
    try {
        const { status } = req.body;
        await service.updateEnquiryStatusService(Number(req.params.id), status);
        res.send(getSuccess(null, "Enquiry status updated successfully."));
    } catch (err) {
        next(err);
    }
}

/**
 * Handles the request to add a new item to an existing enquiry.
 */
export async function addItemToEnquiry(req: Request, res: Response, next: NextFunction) {
    try {
        const enquiryId = Number(req.params.enquiryId);
        const itemData = req.body; // Expects { item_name: string, quantity: number }
        const result = await service.addItemToEnquiryService(enquiryId, itemData);
        res.status(201).send(getSuccess(result, "Item added successfully."));
    } catch (err) {
        next(err);
    }
}


// --- Helper Handlers ---

export async function getCustomerDetails(req: Request, res: Response, next: NextFunction) {
    try {
        const customer = await service.getCustomerDetailsByNameService(req.params.name);
        res.send(getSuccess(customer));
    } catch (err) {
        next(err);
    }
}

export async function searchItems(req: Request, res: Response, next: NextFunction) {
    try {
        const searchTerm = req.query.q as string;
        const items = await service.searchItemsService(searchTerm);
        res.send(getSuccess(items));
    } catch (err) {
        next(err);
    }
}

export async function deleteEnquiryItem(req: Request, res: Response, next: NextFunction) {
    try {
        const enquiryId = Number(req.params.enquiryId);
        const itemId = Number(req.params.itemId);
        await service.deleteEnquiryItemService(enquiryId, itemId);
        res.send(getSuccess(null, "Item deleted successfully."));
    } catch (err) {
        next(err);
    }
}

export async function updateEnquiry(req: Request, res: Response, next: NextFunction) {
  try {
    await service.updateEnquiryService(Number(req.params.id), req.body);
    res.send(getSuccess("Enquiry updated successfully."));
  } catch (err) {
    next(err);
  }
}

export async function getClosedEnquiries(req: Request, res: Response, next: NextFunction) {
    try {
        const enquiries = await service.getClosedEnquiriesService();
        res.send(getSuccess(enquiries));
    } catch (err) {
        next(err);
    }
}

export async function deleteEnquiry(req: Request, res: Response, next: NextFunction) {
  try {
    await service.deleteEnquiryService(Number(req.params.id));
    res.send(getSuccess("Enquiry deleted successfully."));
  } catch (err) {
    next(err);
  }
}

export async function getEnquiryItemById(req: Request, res: Response, next: NextFunction) {
    try {
        const { enquiryId, itemId } = req.params;
        const item = await service.getEnquiryItemByIdService(Number(enquiryId), Number(itemId));
        res.send(getSuccess(item));
    } catch (err) {
        next(err);
    }
}

/**
 * Handles the request to update a single enquiry item.
 */
export async function updateEnquiryItem(req: Request, res: Response, next: NextFunction) {
    try {
        const { enquiryId, itemId } = req.params;
        await service.updateEnquiryItemService(Number(enquiryId), Number(itemId), req.body);
        res.send(getSuccess(null, "Enquiry item updated successfully."));
    } catch (err) {
        next(err);
    }
}