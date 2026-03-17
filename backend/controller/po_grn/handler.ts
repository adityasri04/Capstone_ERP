import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

export async function createGRN(req: Request, res: Response, next: NextFunction) {
  try {
    const grnData = req.body;
    const result = await service.createGRNService(grnData);
    res.status(201).send(getSuccess(result));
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

export async function updateGRN(req: Request, res: Response, next: NextFunction) {
  try {
    const grnId = Number(req.params.id);
    const updatedData = req.body;
    const result = await service.updateGRNService(grnId, updatedData);
    res.send(getSuccess(result));
  } catch (err) {
    next(err);
  }
}