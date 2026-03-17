import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

// GRN Handlers
export async function getAllGRNs(req: Request, res: Response, next: NextFunction) {
  try {
    const grns = await service.getAllGRNsService();
    res.send(getSuccess(grns));
  } catch (err) {
    next(err);
  }
}

export async function getGRNById(req: Request, res: Response, next: NextFunction) {
  try {
    const grnId = Number(req.params.id);
    const grn = await service.getGRNByIdService(grnId);
    res.send(getSuccess(grn));
  } catch (err) {
    next(err);
  }
}

export async function createGRN(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createGRNService(req.body);
    res.status(201).send(getSuccess(result));
  } catch (err) {
    next(err);
  }
}

export async function updateGRN(req: Request, res: Response, next: NextFunction) {
  try {
    const grnId = Number(req.params.id);
    const result = await service.updateGRNService(grnId, req.body);
    res.send(getSuccess(result));
  } catch (err) {
    next(err);
  }
}

export async function deleteGRN(req: Request, res: Response, next: NextFunction) {
  try {
    const grnId = Number(req.params.id);
    const result = await service.deleteGRNService(grnId);
    res.send(getSuccess(result));
  } catch (err) {
    next(err);
  }
}

export async function getGRNByInventoryId(req: Request, res: Response, next: NextFunction) {
  try {
    const inventoryId = Number(req.params.inventoryId);
    const grn = await service.getGRNByInventoryIdService(inventoryId);
    res.send(getSuccess(grn));
  } catch (err) {
    next(err);
  }
}
