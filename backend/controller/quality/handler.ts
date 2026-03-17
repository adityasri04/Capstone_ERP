import { Request, Response, NextFunction } from 'express';
import { getSuccess } from '../../utils/httpResponses';
import { getBadRequest, getNotFound } from '../../utils/httpErrors';
import * as service from './service';

export async function getAllQuality(req: Request, res: Response, next: NextFunction) {
  try {
    const qualityItems = await service.getAllQualityService();
    res.send(getSuccess(qualityItems));
  } catch (error) {
    next(error);
  }
}

export async function getQualityById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw getBadRequest('Invalid ID format');
    }

    const quality = await service.getQualityByIdService(id);
    if (!quality) {
      throw getNotFound(`Quality with ID ${id} not found`);
    }

    res.send(getSuccess(quality));
  } catch (error) {
    next(error);
  }
}

export async function createQuality(req: Request, res: Response, next: NextFunction) {
  try {
    const data = req.body;
    
    if (!data.item_master_id) {
      throw getBadRequest('Item ID is required');
    }

    if (!data.parameters || !Array.isArray(data.parameters) || data.parameters.length === 0) {
      throw getBadRequest('At least one parameter is required');
    }

    const quality = await service.createQualityService(data);
    res.status(201).send(getSuccess(quality));
  } catch (error) {
    next(error);
  }
}

export async function updateQuality(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw getBadRequest('Invalid ID format');
    }

    const quality = await service.getQualityByIdService(id);
    if (!quality) {
      throw getNotFound(`Quality with ID ${id} not found`);
    }

    const data = { id, ...req.body };
    const updatedQuality = await service.updateQualityService(data);
    res.send(getSuccess(updatedQuality));
  } catch (error) {
    next(error);
  }
}

export async function deleteQuality(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw getBadRequest('Invalid ID format');
    }

    const quality = await service.getQualityByIdService(id);
    if (!quality) {
      throw getNotFound(`Quality with ID ${id} not found`);
    }

    await service.deleteQualityService(id);
    res.send(getSuccess({ message: `Quality with ID ${id} successfully deleted` }));
  } catch (error) {
    next(error);
  }
}

export async function deleteQualityParameter(req: Request, res: Response, next: NextFunction) {
  try {
    const qualityId = parseInt(req.params.id);
    const parameterId = parseInt(req.params.parameterId);
    
    if (isNaN(qualityId) || isNaN(parameterId)) {
      throw getBadRequest('Invalid ID format');
    }

    const success = await service.deleteQualityParameterService(parameterId, qualityId);
    if (!success) {
      throw getNotFound(`Parameter with ID ${parameterId} not found`);
    }

    res.send(getSuccess({ message: `Parameter with ID ${parameterId} successfully deleted` }));
  } catch (error) {
    next(error);
  }
}

export async function searchItemMaster(req: Request, res: Response, next: NextFunction) {
  try {
    const term = req.query.term as string;
    if (!term || term.length < 2) {
      throw getBadRequest('Search term must be at least 2 characters');
    }

    const items = await service.searchItemMasterService(term);
    res.send(getSuccess(items));
  } catch (error) {
    next(error);
  }
}

// Quality Reports
export async function getSalesOrdersWithCompletedItems(req: Request, res: Response, next: NextFunction) {
  try {
    const salesOrders = await service.getSalesOrdersWithCompletedItemsService();
    res.send(getSuccess(salesOrders));
  } catch (error) {
    next(error);
  }
}

export async function getCompletedItemsBySalesOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const salesOrderId = parseInt(req.params.salesOrderId);
    console.log('getCompletedItemsBySalesOrder called with ID:', salesOrderId);
    
    if (isNaN(salesOrderId)) {
      throw getBadRequest('Invalid sales order ID format');
    }

    const items = await service.getCompletedItemsBySalesOrderService(salesOrderId);
    
    console.log(`Returning ${items.length} completed items`);
    res.send(getSuccess(items));
  } catch (error) {
    console.error('Error in getCompletedItemsBySalesOrder:', error);
    next(error);
  }
}

export async function updateQualityReport(req: Request, res: Response, next: NextFunction) {
  try {
    const qualityId = parseInt(req.params.id);
    if (isNaN(qualityId)) {
      throw getBadRequest('Invalid quality ID format');
    }

    const data = req.body;
    if (!data.parameters || !Array.isArray(data.parameters) || data.parameters.length === 0) {
      throw getBadRequest('Parameters are required');
    }

    // Validate that each parameter either has an id (existing) or parameter name (new)
    for (const param of data.parameters) {
      if (!param.id && !param.parameter) {
        throw getBadRequest('Each parameter must have either an id or a parameter name');
      }
    }

    const quality = await service.updateQualityReportService(qualityId, data);
    res.send(getSuccess(quality));
  } catch (error) {
    next(error);
  }
}