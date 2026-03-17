import { Request, Response, NextFunction } from 'express';
import * as service from './service';
import { getSuccess } from '../../utils/httpResponses';
import { getBadRequest, getNotFound } from '../../utils/httpErrors';

// Work Order Handlers

export async function getAllWorkOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const workOrders = await service.getAllWorkOrdersService();
    res.send(getSuccess(workOrders));
  } catch (error) {
    next(error);
  }
}

export async function getWorkOrderById(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    
    const workOrder = await service.getWorkOrderByIdService(parseInt(id));
    
    
    
    res.send(getSuccess(workOrder));
  } catch (error) {
    next(error);
  }
}

export async function getWorkOrderByNumber(req: Request, res: Response, next: NextFunction) {
  try {
    const { number } = req.params;
    
    if (!number) throw getBadRequest('Work order number is required');
    
    const workOrder = await service.getWorkOrderByNumberService(number);
    
    if (!workOrder) {
      throw getNotFound(`Work order with number ${number} not found`);
    }
    
    res.send(getSuccess(workOrder));
  } catch (error) {
    next(error);
  }
}

export async function getWorkOrderFullDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    
    if (!id) throw getBadRequest('Work order ID is required');
    
    const workOrder = await service.getWorkOrderFullDetailsService(parseInt(id));
    
    if (!workOrder) {
      throw getNotFound(`Work order with ID ${id} not found`);
    }
    
    res.send(getSuccess(workOrder));
  } catch (error) {
    next(error);
  }
}

export async function createWorkOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const workOrderData = req.body;
    // Convert contractor_id to string to ensure compatibility
    workOrderData.contractor_id = workOrderData.contractor_id.toString();
    
    const workOrder = await service.createWorkOrderService(workOrderData);
    res.status(201).send(getSuccess(workOrder));
  } catch (error) {
    console.error('Error creating work order:', error);
    next(error);
  }
}

export async function updateWorkOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const workOrderData = req.body;
    
    if (!id) throw getBadRequest('Work order ID is required');
    
    const workOrder = await service.updateWorkOrderService(parseInt(id), workOrderData);
    res.send(getSuccess(workOrder));
  } catch (error) {
    next(error);
  }
}

export async function deleteWorkOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    
    if (!id) throw getBadRequest('Work order ID is required');
    
    const result = await service.deleteWorkOrderService(parseInt(id));
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

export async function updateWorkOrderStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!id) throw getBadRequest('Work order ID is required');
    if (!status) throw getBadRequest('Status is required');
    
    if (status !== 'Open' && status !== 'Close') {
      throw getBadRequest('Invalid status. Must be either "Open" or "Close"');
    }
    
    const workOrder = await service.updateWorkOrderStatusService(parseInt(id), status);
    res.send(getSuccess(workOrder));
  } catch (error) {
    next(error);
  }
}

// Contractor Handlers

export async function getAllContractors(req: Request, res: Response, next: NextFunction) {
  try {
    const contractors = await service.getAllContractorsService();
    res.send(getSuccess(contractors || []));
  } catch (error) {
    console.error('Error fetching contractors:', error);
    next(error);
  }
}

export async function getContractorById(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    

    const contractor = await service.getContractorByIdService(parseInt(id));
    
    
    
    res.send(getSuccess(contractor));
  } catch (error) {
    next(error);
  }
}

// Production Plan Step Handlers

export async function getAvailableWoNumbers(req: Request, res: Response, next: NextFunction) {
  try {
    const woNumbers = await service.getAvailableWoNumbersService();
    res.send(getSuccess(woNumbers));
  } catch (error) {
    next(error);
  }
}

export async function getStepByWoNumber(req: Request, res: Response, next: NextFunction) {
  try {
    const { number } = req.params;
    
    if (!number) throw getBadRequest('Work order number is required');
    
    const step = await service.getStepByWoNumberService(number);
    
    if (!step) {
      throw getNotFound(`Step with work order number ${number} not found`);
    }
    
    res.send(getSuccess(step));
  } catch (error) {
    next(error);
  }
}

export async function getStepItemsByStepId(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    
    if (!id) throw getBadRequest('Step ID is required');
    
    const items = await service.getStepItemsByStepIdService(parseInt(id));
    res.send(getSuccess(items));
  } catch (error) {
    next(error);
  }
}

export async function getStepParametersByStepId(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    
    if (!id) throw getBadRequest('Step ID is required');
    
    const parameters = await service.getStepParametersByStepIdService(parseInt(id));
    res.send(getSuccess(parameters));
  } catch (error) {
    next(error);
  }
}

// Work Order Services Handlers

export async function getServicesByWorkOrderNumber(req: Request, res: Response, next: NextFunction) {
  try {
    const { number } = req.params;
    
    if (!number) throw getBadRequest('Work order number is required');
    
    const services = await service.getServicesByWorkOrderNumberService(number);
    res.send(getSuccess(services));
  } catch (error) {
    next(error);
  }
}

export async function getServiceById(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    
    if (!id) throw getBadRequest('Service ID is required');
    
    const serviceItem = await service.getServiceByIdService(parseInt(id));
    
    if (!serviceItem) {
      throw getNotFound(`Service with ID ${id} not found`);
    }
    
    res.send(getSuccess(serviceItem));
  } catch (error) {
    next(error);
  }
}

export async function createService(req: Request, res: Response, next: NextFunction) {
  try {
    const serviceData = req.body;
    
    if (!serviceData.service_code) throw getBadRequest('Service code is required');
    if (!serviceData.service_name) throw getBadRequest('Service name is required');
    if (!serviceData.qty) throw getBadRequest('Quantity is required');
    if (!serviceData.unit_price) throw getBadRequest('Unit price is required');
    if (!serviceData.wo_number) throw getBadRequest('Work order number is required');
    
    const serviceItem = await service.createServiceService(serviceData);
    res.status(201).send(getSuccess(serviceItem));
  } catch (error) {
    next(error);
  }
}

export async function updateService(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const serviceData = req.body;
    
    if (!id) throw getBadRequest('Service ID is required');
    
    const serviceItem = await service.updateServiceService(parseInt(id), serviceData);
    res.send(getSuccess(serviceItem));
  } catch (error) {
    next(error);
  }
}

export async function deleteService(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    
    if (!id) throw getBadRequest('Service ID is required');
    
    const result = await service.deleteServiceService(parseInt(id));
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Work Order GRN Handlers

export async function getGrnById(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    
    if (!id) throw getBadRequest('GRN ID is required');
    
    const grn = await service.getGrnByIdService(id);
    
    if (!grn) {
      throw getNotFound(`GRN with ID ${id} not found`);
    }
    
    res.send(getSuccess(grn));
  } catch (error) {
    next(error);
  }
}

export async function getGrnsByWorkOrderId(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    
    if (!id) throw getBadRequest('Work order ID is required');
    
    const grns = await service.getGrnsByWorkOrderIdService(parseInt(id));
    res.send(getSuccess(grns));
  } catch (error) {
    next(error);
  }
}

export async function getGrnsByWorkOrderNumber(req: Request, res: Response, next: NextFunction) {
  try {
    const { number } = req.params;
    
    if (!number) throw getBadRequest('Work order number is required');
    
    const grns = await service.getGrnsByWorkOrderNumberService(number);
    res.send(getSuccess(grns));
  } catch (error) {
    next(error);
  }
}

export async function deleteGrn(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    
    if (!id) throw getBadRequest('GRN ID is required');
    
    const result = await service.deleteGrnService(id);
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// GRN Items Handlers

export async function getGrnItemsByGrnId(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    
    if (!id) throw getBadRequest('GRN ID is required');
    
    const items = await service.getGrnItemsByGrnIdService(id);
    res.send(getSuccess(items));
  } catch (error) {
    next(error);
  }
}

export async function createGrnItem(req: Request, res: Response, next: NextFunction) {
  try {
    const itemData = req.body;
    
    if (!itemData.grn_id) throw getBadRequest('GRN ID is required');
    if (!itemData.item_name) throw getBadRequest('Item name is required');
    
    const item = await service.createGrnItemService(itemData);
    res.status(201).send(getSuccess(item));
  } catch (error) {
    next(error);
  }
}

export async function updateGrnItem(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const itemData = req.body;
    
    if (!id) throw getBadRequest('Item ID is required');
    
    const item = await service.updateGrnItemService(parseInt(id), itemData);
    res.send(getSuccess(item));
  } catch (error) {
    next(error);
  }
}

export async function deleteGrnItem(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    
    if (!id) throw getBadRequest('Item ID is required');
    
    const result = await service.deleteGrnItemService(parseInt(id));
    res.send(getSuccess(result));
  } catch (error) {
    next(error);
  }
}

// Helper Handlers

export async function getNextGrnNumber(req: Request, res: Response, next: NextFunction) {
  try {
    const grnNumber = await service.getNextGrnNumberService();
    res.send(getSuccess({ grn_number: grnNumber }));
  } catch (error) {
    next(error);
  }
}
export async function createGrn(req: Request, res: Response, next: NextFunction) {
  try {
    const grnData = req.body;
    
    // Validate required fields
    if (!grnData.wo_id) throw getBadRequest('Work order ID is required');
    if (!grnData.wo_number) throw getBadRequest('Work order number is required');
    if (!grnData.grn_date) throw getBadRequest('GRN date is required');
    if (!grnData.items || !Array.isArray(grnData.items) || grnData.items.length === 0) {
      throw getBadRequest('At least one item is required');
    }
    
    // Validate each item
    for (const item of grnData.items) {
      if (!item.item_name) throw getBadRequest('Item name is required for all items');
    }
    
    const grn = await service.createGrnService(grnData);
    res.status(201).send(getSuccess(grn));
  } catch (error) {
    next(error);
  }
}

export async function updateGrn(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const grnData = req.body;
    
    if (!id) throw getBadRequest('GRN ID is required');
    
    // If items are provided, validate them
    if (grnData.items && Array.isArray(grnData.items)) {
      for (const item of grnData.items) {
        if (!item.item_name) throw getBadRequest('Item name is required for all items');
      }
    }
    
    const grn = await service.updateGrnService(id, grnData);
    res.send(getSuccess(grn));
  } catch (error) {
    next(error);
  }
}