import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

// Purchase Order Handlers
export async function getAllPurchaseOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const purchaseOrders = await service.getAllPurchaseOrdersService();
    res.send(getSuccess(purchaseOrders));
  } catch (err) {
    next(err);
  }
}

export async function getPurchaseOrderById(req: Request, res: Response, next: NextFunction) {
  try {
    const poId = Number(req.params.id);
    const purchaseOrder = await service.getPurchaseOrderByIdService(poId);
    res.send(getSuccess(purchaseOrder));
  } catch (err) {
    next(err);
  }
}

export async function createPurchaseOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createPurchaseOrderService(req.body);
    res.status(201).send(getSuccess(result));
  } catch (err) {
    next(err);
  }
}

export async function updatePurchaseOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const poId = Number(req.params.id);
    const result = await service.updatePurchaseOrderService(poId, req.body);
    res.send(getSuccess(result ?? { success: true }));
  } catch (err) {
    next(err);
  }
}

export async function deletePurchaseOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const poId = Number(req.params.id);
    const result = await service.deletePurchaseOrderService(poId);
    res.send(getSuccess(result));
  } catch (err) {
    next(err);
  }
}

export async function updatePurchaseOrderStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const poId = Number(req.params.id);
    const { status } = req.body;
    
    if (status !== 'Open' && status !== 'Close') {
      res.status(400).send({ success: false, message: "Status must be either 'Open' or 'Close'" });
      return;
    }
    
    const result = await service.updatePOStatusService(poId, status);
    
    // Enhanced response
    const responseMessage = {
      success: true,
      message: result.message,
      data: {
        poId,
        status,
        inventoryCreated: 'inventoryCreated' in result ? (result as any).inventoryCreated : false
      }
    };
    
    res.send(getSuccess(responseMessage));
  } catch (err) {
    next(err);
  }
}

// Purchase Order Items Handlers
export async function getPOItems(req: Request, res: Response, next: NextFunction) {
  try {
    const poId = Number(req.params.poId || req.params.id);
    console.log(`[Backend] getPOItems handler called with poId: ${poId} (type: ${typeof poId})`);
    console.log(`[Backend] Request params:`, req.params);
    const items = await service.getPOItemsService(poId);
    console.log(`[Backend] getPOItems handler returning ${(items as any[]).length} items`);
    res.send(getSuccess(items));
  } catch (err) {
    console.error(`[Backend] getPOItems handler error:`, err);
    next(err);
  }
}

export async function createPOItem(req: Request, res: Response, next: NextFunction) {
  try {
    const poId = Number(req.params.poId || req.params.id);
    const result = await service.createPOItemService(poId, req.body);
    res.status(201).send(getSuccess(result));
  } catch (err) {
    next(err);
  }
}

export async function updatePOItem(req: Request, res: Response, next: NextFunction) {
  try {
    const poId = Number(req.params.poId || req.params.id);
    const itemId = Number(req.params.itemId);
    const result = await service.updatePOItemService(poId, itemId, req.body);
    res.send(getSuccess(result));
  } catch (err) {
    next(err);
  }
}

export async function deletePOItem(req: Request, res: Response, next: NextFunction) {
  try {
    const poId = Number(req.params.poId || req.params.id);
    const itemId = Number(req.params.itemId);
    const result = await service.deletePOItemService(poId, itemId);
    res.send(getSuccess(result));
  } catch (err) {
    next(err);
  }
}

// Utility Handlers
export async function getVendorInfoByName(req: Request, res: Response, next: NextFunction) {
  try {
    const vendorName = req.params.vendorName || req.query.vendorName as string;
    const vendorInfo = await service.getVendorInfoByNameService(vendorName);
    res.send(getSuccess(vendorInfo ?? null));
  } catch (err) {
    next(err);
  }
}

export async function getApprovedVendors(req: Request, res: Response, next: NextFunction) {
  try {
    const vendors = await service.getApprovedVendorsService();
    res.send(getSuccess(vendors ?? []));
  } catch (err) {
    next(err);
  }
}


export async function searchItemsPo(req: Request, res: Response, next: NextFunction) {
  try {
    const term = req.query.term as string;
    if (!term || term.length < 2) {
      res.send(getSuccess([]));
      return; // Add this return statement to prevent function from continuing
    }
    
    const items = await service.searchItemsPoService(term);
    res.send(getSuccess(items));
    // No return statement here, function naturally ends
  } catch (err) {
    next(err);
  }
}

// Add handler to update just the GST rate
export async function updatePOGst(req: Request, res: Response, next: NextFunction) {
  try {
    const poId = Number(req.params.id);
    const { gst } = req.body;
    
    if (gst === undefined || isNaN(Number(gst))) {
      res.status(400).send({ success: false, message: "Valid GST rate is required" });
      return;
    }
    
    const result = await service.updatePOGstService(poId, Number(gst));
    res.send(getSuccess(result));
  } catch (err) {
    next(err);
  }
}

// Purchase Order Item Usage Tracking Handlers
export async function getAvailablePOItems(req: Request, res: Response, next: NextFunction) {
  try {
    const poId = parseInt(req.params.poId);
    if (isNaN(poId)) {
      res.status(400).json({ success: false, error: 'Invalid purchase order ID' });
      return;
    }

    const items = await service.getAvailablePOItemsService(poId);
    res.json(getSuccess(items));
  } catch (err) {
    next(err);
  }
}

export async function updatePOItemUsage(req: Request, res: Response, next: NextFunction) {
  try {
    const { poId, itemId } = req.params;
    const { usedQuantity } = req.body;

    if (!poId || !itemId || !usedQuantity) {
      res.status(400).json({ success: false, error: 'PO ID, item ID, and used quantity are required' });
      return;
    }

    const result = await service.updatePOItemUsageService(parseInt(poId), parseInt(itemId), parseFloat(usedQuantity));
    res.json(getSuccess(result));
  } catch (err) {
    next(err);
  }
}

export async function getPOItemUsageStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const poId = parseInt(req.params.poId);
    if (isNaN(poId)) {
      res.status(400).json({ success: false, error: 'Invalid purchase order ID' });
      return;
    }

    const items = await service.getPOItemUsageStatusService(poId);
    res.json(getSuccess(items));
  } catch (err) {
    next(err);
  }
}

// Update getPOTotal handler to return both total and grand_total
export async function getPOTotal(req: Request, res: Response, next: NextFunction) {
  try {
    const poId = Number(req.params.id);
    const totals = await service.getPOTotalService(poId);
    
    res.send(getSuccess({ 
      po_id: poId, 
      total: totals.total,
      grand_total: totals.grand_total 
    }));
  } catch (err) {
    console.error(`Error getting total for PO #${req.params.id}:`, err);
    next(err);
  }
}