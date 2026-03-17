import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";
import { pushToInstallationService, pushToQualityService } from "./service";

export async function getAllSalesOrders(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await service.getAllSalesOrdersService();
    res.send(getSuccess(rows));
  } catch (err) {
    next(err);
  }
}

export async function getSalesOrderById(req: Request, res: Response, next: NextFunction) {
  try {
    const row = await service.getSalesOrderByIdService(Number(req.params.id));
    res.send(getSuccess(row));
  } catch (err) {
    next(err);
  }
}

export async function createSalesOrder(req: Request, res: Response, next: NextFunction) {
  try {
    await service.createSalesOrderService(req.body);
    res.send(getSuccess("Sales order created successfully."));
  } catch (err) {
    next(err);
  }
}

export async function updateSalesOrder(req: Request, res: Response, next: NextFunction) {
  try {
    await service.updateSalesOrderService(Number(req.params.id), req.body);
    res.send(getSuccess("Sales order updated successfully."));
  } catch (err) {
    next(err);
  }
}

export async function deleteSalesOrder(req: Request, res: Response, next: NextFunction) {
  try {
    await service.deleteSalesOrderService(Number(req.params.id));
    res.send(getSuccess("Sales order deleted successfully."));
  } catch (err) {
    next(err);
  }
}

export async function closeSalesOrder(req: Request, res: Response, next: NextFunction) {
  try {
    await service.closeSalesOrderService(Number(req.params.id));
    res.send(getSuccess("Sales order closed successfully."));
  } catch (err) {
    next(err);
  }
}


// Add handler to update just the GST rate
export async function updateSalesOrderGst(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const { gst } = req.body;
    await service.updateSalesOrderGstService(id, Number(gst));
    res.send(getSuccess(null, "GST rate updated successfully"));
  } catch (err) {
    next(err);
  }
}

// Add handler to recalculate the total amount
export async function recalculateSalesOrderTotal(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    await service.updateSalesOrderTotalService(id);
    res.send(getSuccess(null, "Sales order total recalculated successfully"));
  } catch (err) {
    next(err);
  }
}

export async function pushToQuality(req: Request, res: Response): Promise<void> {
  try {
    const { product_name, hsn_code } = req.body;

    if (!product_name) {
      res.status(400).json({ 
        success: false, 
        error: "product_name is required" 
      });
      return;
    }

    await pushToQualityService({ product_name, hsn_code });
    
    res.json({ 
      success: true, 
      message: "Item pushed to quality successfully" 
    });
  } catch (err: any) {
    console.error("Error in pushToQuality:", err);
    res.status(500).json({ 
      success: false, 
      error: err.message || "Failed to push item to quality" 
    });
  }
}

export async function pushToInstallation(req: Request, res: Response): Promise<void> {
  try {
    const { product_name, hsn_code } = req.body;

    if (!product_name) {
      res.status(400).json({ 
        success: false, 
        error: "product_name is required" 
      });
      return;
    }

    await pushToInstallationService({ product_name, hsn_code });
    
    res.json({ 
      success: true, 
      message: "Item pushed to installation successfully" 
    });
  } catch (err: any) {
    console.error("Error in pushToInstallation:", err);
    res.status(500).json({ 
      success: false, 
      error: err.message || "Failed to push item to installation" 
    });
  }
}