import { Request, Response, NextFunction } from "express";
import { create_internal_consumables_service, get_internal_consumables_service, get_internal_consumables_by_id_service, update_internal_consumables_service, delete_internal_consumables_service, get_internal_consumables_dependencies_service } from "./service";
import { getSuccess } from "../../utils/httpResponses";
import { getBadRequest } from "../../utils/httpErrors";

export async function create_internal_consumables(req: Request, res: Response, next: NextFunction) {
  try {
    const data = req.body;
    await create_internal_consumables_service(data);
    res.json(getSuccess("Internal consumable created successfully"));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_internal_consumables(req: Request, res: Response, next: NextFunction) {
  try {
    const goods = await get_internal_consumables_service();
    res.json(getSuccess(goods));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_internal_consumables_by_id(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const good = await get_internal_consumables_by_id_service(id);
    if (!good) {
      res.status(404).json(getBadRequest("Internal consumable not found"));
      return;
    }
    res.json(getSuccess(good));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function update_internal_consumables(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = req.body;
    await update_internal_consumables_service(id, data);
    res.json(getSuccess("Internal consumable updated successfully"));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_internal_consumables_dependencies(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const dependencies = await get_internal_consumables_dependencies_service(id);
    res.json(getSuccess(dependencies));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function delete_internal_consumables(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { cascade } = req.query;
    
    // Convert cascade query parameter to boolean
    const shouldCascade = cascade === 'true' || cascade === '1';
    
    await delete_internal_consumables_service(id, shouldCascade);
    
    if (shouldCascade) {
      res.json(getSuccess("Internal consumable and related inventory records deleted successfully"));
    } else {
      res.json(getSuccess("Internal consumable deleted successfully"));
    }
  } catch (err) {
    next(getBadRequest(String(err)));
  }
} 