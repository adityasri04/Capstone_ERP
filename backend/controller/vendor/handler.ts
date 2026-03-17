  import { Request, Response, NextFunction } from "express";
  import * as service from "./service";
  import { getSuccess } from "../../utils/httpResponses";

export async function get_all_vendors(req: Request, res: Response, next: NextFunction) {
  try {
    // MODIFIED: Read status from query string  
    const status = req.query.status as 'Pending' | 'Approved' | 'Rejected' | undefined;
    const vendors = await service.get_all_vendors_service(status);
    res.send(getSuccess(vendors));
  } catch (err) {
    next(err);
  }
}

export async function get_vendor_by_id(req: Request, res: Response, next: NextFunction) {
  try {
    const vendor = await service.get_vendor_by_id_service(Number(req.params.id));
    res.send(getSuccess(vendor));
  } catch (err) {
    next(err);
  }
}

export async function create_vendor(req: Request, res: Response, next: NextFunction) {
  try {
    await service.create_vendor_service(req.body);
    res.send(getSuccess("Vendor created"));
  } catch (err) {
    next(err);
  }
}

export async function update_vendor(req: Request, res: Response, next: NextFunction) {
  try {
    await service.updateVendorService(Number(req.params.id), req.body);
    res.send(getSuccess("Vendor updated"));
  } catch (err) {
    next(err);
  }
}

export async function delete_vendor(req: Request, res: Response, next: NextFunction) {
  try {
    await service.delete_vendor_service(Number(req.params.id));
    res.send(getSuccess("Vendor deleted"));
  } catch (err) {
    next(err);
  }
}

export async function approve_vendor(req: Request, res: Response, next: NextFunction) {
  try {
    await service.approve_vendor_service(Number(req.params.id));
    res.send(getSuccess("Vendor approved"));
  } catch (err) {
    next(err);
  }
}