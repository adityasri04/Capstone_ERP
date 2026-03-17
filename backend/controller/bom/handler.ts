import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

// BOM Handlers
export async function createBom(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createBomService(req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function getAllBoms(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getAllBomsService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function getBomById(req: Request, res: Response, next: NextFunction) {
  try {
    const bom_id = req.params.id;
    const result = await service.getBomByIdService(bom_id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function updateBom(req: Request, res: Response, next: NextFunction) {
  try {
    const bom_id = req.params.id;
    const result = await service.updateBomService(bom_id, req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function deleteBom(req: Request, res: Response, next: NextFunction) {
  try {
    const bom_id = req.params.id;
    const result = await service.deleteBomService(bom_id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// BOM Products Handlers
export async function createBomProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createBomProductService(req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function getBomProductsByBomId(req: Request, res: Response, next: NextFunction) {
  try {
    const bom_id = req.params.bomId;
    const result = await service.getBomProductsByBomIdService(bom_id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function getBomProductById(req: Request, res: Response, next: NextFunction) {
  try {
    const bom_product_id = req.params.id;
    const result = await service.getBomProductByIdService(bom_product_id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function updateBomProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const bom_product_id = req.params.id;
    const result = await service.updateBomProductService(bom_product_id, req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function deleteBomProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const bom_product_id = req.params.id;
    const result = await service.deleteBomProductService(bom_product_id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// BOM Product Items Handlers
export async function createBomProductItem(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createBomProductItemService(req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function getAllBomProductItems(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getAllBomProductItemsService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function getBomProductItemById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await service.getBomProductItemByIdService(id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function updateBomProductItem(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await service.updateBomProductItemService(id, req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function deleteBomProductItem(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await service.deleteBomProductItemService(id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Search and Utility Handlers
export async function searchSalesOrders(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.searchSalesOrdersService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function getSalesOrderItems(req: Request, res: Response, next: NextFunction) {
  try {
    const sales_order_id = parseInt(req.params.salesOrderId, 10);
    const result = await service.getSalesOrderItemsService(sales_order_id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function getRawMaterialsForProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const product_id = parseInt(req.params.productId, 10);
    const result = await service.getRawMaterialsForProductService(product_id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function getProductItemsByProductId(req: Request, res: Response, next: NextFunction) {
  try {
    const product_id = parseInt(req.params.productId, 10);
    const result = await service.getProductItemsByProductIdService(product_id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function getBomProductItemsByProductId(req: Request, res: Response, next: NextFunction) {
  try {
    const product_id = parseInt(req.params.productId, 10);
    const result = await service.getBomProductItemsByProductIdService(product_id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function checkBomExistsForSalesOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const sales_order_id = parseInt(req.params.salesOrderId, 10);
    const result = await service.checkBomExistsForSalesOrderService(sales_order_id);
    res.send(getSuccess({ exists: result }));
  } catch (error) {
    next(error);
  }
}

export async function getItemMasterProducts(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getItemMasterProductsService();
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function getDetailedBom(req: Request, res: Response, next: NextFunction) {
  try {
    const bom_id = req.params.id;
    const result = await service.getDetailedBomService(bom_id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// BOM Item Parameters Handlers
export async function getBomItemParametersByItemId(req: Request, res: Response, next: NextFunction) {
  try {
    const itemId = parseInt(req.params.itemId, 10);
    const result = await service.getBomItemParametersByItemIdService(itemId);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function createBomItemParameter(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createBomItemParameterService(req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function updateBomItemParameter(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await service.updateBomItemParameterService(id.toString(), req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function deleteBomItemParameter(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await service.deleteBomItemParameterService(id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Combined Product Items and Parameters Handlers
export async function getBomProductItemWithParameters(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id, 10);
    const result = await service.getBomProductItemWithParametersService(id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function saveBomProductItemWithParameters(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.saveBomProductItemWithParametersService(req.body);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}