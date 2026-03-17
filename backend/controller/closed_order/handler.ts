import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

export async function getAllClosedOrders(_req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await service.getAllClosedOrdersService();
    res.send(getSuccess(rows));
  } catch (err) {
    next(err);
  }
}

export async function getClosedOrderById(req: Request, res: Response, next: NextFunction) {
  try {
    const row = await service.getClosedOrderByIdService(Number(req.params.id));
    res.send(getSuccess(row));
  } catch (err) {
    next(err);
  }
}


