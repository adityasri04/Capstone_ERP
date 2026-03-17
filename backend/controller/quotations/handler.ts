// backend/controller/quotations/handler.ts

import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

export async function getAllQuotations(req: Request, res: Response, next: NextFunction) {
    try {
        const quotations = await service.getAllQuotationsService();
        res.send(getSuccess(quotations));
    } catch (err) {
        next(err);
    }
}

export async function getQuotationById(req: Request, res: Response, next: NextFunction) {
    try {
        const quotation = await service.getQuotationByIdService(Number(req.params.id));
        res.send(getSuccess(quotation));
    } catch (err) {
        next(err);
    }
}

export async function createQuotation(req: Request, res: Response, next: NextFunction) {
    try {
        const result = await service.createQuotationService(req.body);
        res.status(201).send(getSuccess(result, "Quotation created successfully."));
    } catch (err) {
        next(err);
    }
}

export async function updateQuotationStatus(req: Request, res: Response, next: NextFunction) {
    try {
        const { status } = req.body;
        await service.updateQuotationStatusService(Number(req.params.id), status);
        res.send(getSuccess(null, "Quotation status updated."));
    } catch (err) {
        next(err);
    }
}

export async function addItemToQuotation(req: Request, res: Response, next: NextFunction) {
    try {
        const quotationId = Number(req.params.id);
        await service.addItemToQuotationService(quotationId, req.body);
        res.status(201).send(getSuccess(null, "Item added to quotation."));
    } catch (err) {
        next(err);
    }
}

export async function deleteQuotationItem(req: Request, res: Response, next: NextFunction) {
    try {
        const { id, itemId } = req.params;
        await service.deleteQuotationItemService(Number(id), Number(itemId));
        res.send(getSuccess(null, "Item removed from quotation."));
    } catch (err) {
        next(err);
    }
}

export async function deleteQuotation(req: Request, res: Response, next: NextFunction) {
  try {
    await service.deleteQuotationService(Number(req.params.id));
    res.send(getSuccess("Quotation deleted successfully."));
  } catch (err) {
    next(err);
  }
}

export async function updateQuotation(req: Request, res: Response, next: NextFunction) {
  try {
    await service.updateQuotationService(Number(req.params.id), req.body);
    res.send(getSuccess("Quotation updated successfully."));
  } catch (err) {
    next(err);
  }
}

export async function getQuotationItemById(req: Request, res: Response, next: NextFunction) {
    try {
        const { quotationId, itemId } = req.params;
        const item = await service.getQuotationItemByIdService(Number(quotationId), Number(itemId));
        res.send(getSuccess(item));
    } catch (err) {
        next(err);
    }
}


export async function updateQuotationItem(req: Request, res: Response, next: NextFunction) {
    try {
        const { quotationId, itemId } = req.params;
        await service.updateQuotationItemService(Number(quotationId), Number(itemId), req.body);
        res.send(getSuccess(null, "Quotation item updated successfully."));
    } catch (err) {
        next(err);
    }
}

export async function getQuotationWithSalesOrderInfo(req: Request, res: Response, next: NextFunction) {
    try {
        const quotation = await service.getQuotationWithSalesOrderInfo(Number(req.params.id));
        res.send(getSuccess(quotation));
    } catch (err) {
        next(err);
    }
}

// Add new handler to update just the GST rate
export async function updateQuotationGst(req: Request, res: Response, next: NextFunction) {
    try {
        const { id } = req.params;
        const { gst } = req.body;
        await service.updateQuotationGstService(Number(id), Number(gst));
        res.send(getSuccess(null, "GST rate updated successfully."));
    } catch (err) {
        next(err);
    }
}