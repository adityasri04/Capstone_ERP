import { Request, Response, NextFunction } from 'express';
import { getSuccess } from '../../utils/httpResponses';
import { getBadRequest, getNotFound } from '../../utils/httpErrors';
import * as service from './service';

export async function getSalesOrdersWithQualityItems(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const salesOrders = await service.getSalesOrdersWithQualityItemsService();
    res.send(getSuccess(salesOrders));
  } catch (error) {
    next(error);
  }
}

export async function getInstallationItemsBySalesOrder(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const salesOrderId = parseInt(req.params.salesOrderId);
    if (isNaN(salesOrderId)) {
      throw getBadRequest('Invalid sales order ID');
    }

    const items = await service.getInstallationItemsBySalesOrderService(salesOrderId);
    res.send(getSuccess(items));
  } catch (error) {
    next(error);
  }
}

export async function createInstallationForItem(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { itemMasterId } = req.body;
    if (!itemMasterId) {
      throw getBadRequest('Item master ID is required');
    }

    const installationId = await service.createInstallationForItemService(itemMasterId);
    res.status(201).send(getSuccess({ id: installationId }));
  } catch (error) {
    next(error);
  }
}

export async function getInstallationById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw getBadRequest('Invalid installation ID');
    }

    const installation = await service.getInstallationByIdService(id);
    if (!installation) {
      throw getNotFound(`Installation with ID ${id} not found`);
    }

    res.send(getSuccess(installation));
  } catch (error) {
    next(error);
  }
}

export async function getInstallationSteps(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const installationId = parseInt(req.params.id);
    if (isNaN(installationId)) {
      throw getBadRequest('Invalid installation ID');
    }

    const steps = await service.getInstallationStepsService(installationId);
    res.send(getSuccess(steps));
  } catch (error) {
    next(error);
  }
}

export async function addInstallationStep(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const installationId = parseInt(req.params.id);
    const { parameter } = req.body;

    if (isNaN(installationId)) {
      throw getBadRequest('Invalid installation ID');
    }
    if (!parameter) {
      throw getBadRequest('Parameter is required');
    }

    const stepId = await service.addInstallationStepService(installationId, parameter);
    res.status(201).send(getSuccess({ id: stepId }));
  } catch (error) {
    next(error);
  }
}


export async function updateInstallationStatus(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;

    if (isNaN(id)) {
      throw getBadRequest('Invalid installation ID');
    }
    if (!status || !['ready to dispatch', 'dispatched', 'installation completed'].includes(status)) {
      throw getBadRequest('Valid status is required');
    }

    const success = await service.updateInstallationStatusService(id, status);
    if (!success) {
      throw getNotFound(`Installation with ID ${id} not found`);
    }

    res.send(getSuccess({ message: 'Installation status updated successfully' }));
  } catch (error) {
    next(error);
  }
}

export async function deleteInstallationStep(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const installationId = parseInt(req.params.id);
    const stepId = parseInt(req.params.stepId);

    if (isNaN(installationId) || isNaN(stepId)) {
      throw getBadRequest('Invalid ID format');
    }

    const success = await service.deleteInstallationStepService(stepId, installationId);
    if (!success) {
      throw getNotFound(`Step with ID ${stepId} not found`);
    }

    res.send(getSuccess({ message: 'Step deleted successfully' }));
  } catch (error) {
    next(error);
  }
}

export async function updateInstallationStepStatus(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const installationId = parseInt(req.params.id);
    const stepId = parseInt(req.params.stepId);
    const { status } = req.body;

    if (isNaN(installationId) || isNaN(stepId)) {
      throw getBadRequest('Invalid ID format');
    }
    if (!status || !['Yes', 'No'].includes(status)) {
      throw getBadRequest('Valid status (Yes/No) is required');
    }

    const success = await service.updateInstallationStepStatusService(stepId, status);
    if (!success) {
      throw getNotFound(`Step with ID ${stepId} not found`);
    }

    res.send(getSuccess({ message: 'Step status updated successfully' }));
  } catch (error) {
    next(error);
  }
}