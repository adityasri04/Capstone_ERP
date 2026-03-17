import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

// Get all BOMs for MRP
export async function getAllBomsForMrp(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getAllBomsForMrpService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Get products for a specific BOM for MRP
export async function getBomProductsForMrp(req: Request, res: Response, next: NextFunction) {
  try {
    const bomId = req.params.bomId;
    const result = await service.getBomProductsForMrpService(bomId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Get components for a product with availability info
export async function getProductComponentsWithAvailability(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const productItemId = parseInt(req.params.productItemId, 10);
    
    // Validate that productItemId is a valid number
    if (isNaN(productItemId) || productItemId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid product item ID"
      });
      return;
    }
    
    const result = await service.getProductComponentsWithAvailabilityService(productItemId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Get batch details for a component
export async function getComponentBatches(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const componentId = parseInt(req.params.componentId, 10);
    const itemId = parseInt(req.params.itemId, 10);
    
    // Validate that both IDs are valid numbers
    if (isNaN(componentId) || componentId <= 0 || isNaN(itemId) || itemId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid component ID or item ID"
      });
      return;
    }
    
    const result = await service.getComponentBatchesService(componentId, itemId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Get total available quantity for a raw material
export async function getTotalAvailableQuantity(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const itemId = parseInt(req.params.itemId, 10);
    
    // Validate that itemId is a valid number
    if (isNaN(itemId) || itemId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid item ID"
      });
      return;
    }
    
    const result = await service.getTotalAvailableQuantityService(itemId);
    res.send(getSuccess({ total_available_quantity: result }));
  } catch (error) {
    next(error);
  }
}

// Save batch allocation
export async function saveBatchAllocation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await service.saveBatchAllocationService(req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Delete a batch allocation
export async function deleteBatchAllocation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const batchId = req.params.batchId;
    const componentId = parseInt(req.query.componentId as string, 10);
    const result = await service.deleteBatchAllocationService(batchId, componentId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Get all batch allocations for a component
export async function getBatchAllocationsForComponent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const componentId = parseInt(req.params.componentId, 10);
    const result = await service.getBatchAllocationsForComponentService(componentId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Get MRP summary report
export async function getMrpSummaryReport(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await service.getMrpSummaryReportService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Get inventory shortages
export async function getInventoryShortages(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await service.getInventoryShortagesService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Get BOM product item with allocation details
export async function getBomProductItemWithAllocations(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const itemId = parseInt(req.params.itemId, 10);
    const result = await service.getBomProductItemWithAllocationsService(itemId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Get all allocations by BOM ID
export async function getAllocationsByBomId(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const bomId = req.params.bomId;
    const result = await service.getAllocationsByBomIdService(bomId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Check allocation status for entire BOM
export async function checkBomAllocationStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const bomId = req.params.bomId;
    const result = await service.checkBomAllocationStatusService(bomId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Get component details with batch allocations
export async function getComponentDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const componentId = parseInt(req.params.componentId);
    
    if (isNaN(componentId) || componentId <= 0) {
      res.status(400).json({ 
        message: "Invalid component ID. Component ID must be a positive number.",
        status: 400 
      });
      return;
    }
    
    const result = await service.getComponentDetailsService(componentId);
    
    if (!result) {
      res.status(404).json({ 
        message: "Component not found.",
        status: 404 
      });
      return;
    }
    
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Add after existing handlers:

// Lock product allocations
export async function lockProductAllocations(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const productItemId = parseInt(req.params.productItemId, 10);
    
    if (isNaN(productItemId) || productItemId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid product item ID"
      });
      return;
    }
    
    const result = await service.lockProductAllocationsService(productItemId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Check product lock status
export async function checkProductLockStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const productItemId = parseInt(req.params.productItemId, 10);
    
    if (isNaN(productItemId) || productItemId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid product item ID"
      });
      return;
    }
    
    const isLocked = await service.checkProductLockStatusService(productItemId);
    res.send(getSuccess({ is_locked: isLocked }));
  } catch (error) {
    next(error);
  }
}

// Update batch allocation
export async function updateBatchAllocation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const batchId = req.params.batchId;
    const { componentId, allocatedQty } = req.body;
    
    if (!componentId || !allocatedQty || allocatedQty <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid component ID or allocated quantity"
      });
      return;
    }
    
    const result = await service.updateBatchAllocationService(batchId, componentId, allocatedQty);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Delete specific batch allocation
export async function deleteSpecificBatchAllocation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const batchId = req.params.batchId;
    const componentId = parseInt(req.query.componentId as string, 10);
    
    if (isNaN(componentId) || componentId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid component ID"
      });
      return;
    }
    
    const result = await service.deleteSpecificBatchAllocationService(batchId, componentId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}