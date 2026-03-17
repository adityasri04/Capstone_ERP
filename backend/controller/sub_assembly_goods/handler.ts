import { Request, Response, NextFunction } from "express";
import { create_sub_assembly_goods_service, get_sub_assembly_goods_service, get_sub_assembly_goods_by_id_service, update_sub_assembly_goods_service, delete_sub_assembly_goods_service, create_sub_assembly_goods_inward_service, get_sub_assembly_goods_inward_service, get_sub_assembly_goods_dependencies_service } from "./service";
import { getSuccess } from "../../utils/httpResponses";
import { getBadRequest } from "../../utils/httpErrors";

export async function create_sub_assembly_goods(req: Request, res: Response, next: NextFunction) {
  try {
    const data = req.body;
    await create_sub_assembly_goods_service(data);
    res.json(getSuccess("Sub Assembly Good created successfully"));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_sub_assembly_goods(req: Request, res: Response, next: NextFunction) {
  try {
    const goods = await get_sub_assembly_goods_service();
    res.json(getSuccess(goods));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_sub_assembly_goods_by_id(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const good = await get_sub_assembly_goods_by_id_service(id);
    if (!good) {
      res.status(404).json(getBadRequest("Sub assembly good not found"));
      return;
    }
    res.json(getSuccess(good));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function update_sub_assembly_goods(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = req.body;
    await update_sub_assembly_goods_service(id, data);
    res.json(getSuccess("Sub assembly good updated successfully"));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_sub_assembly_goods_dependencies(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const dependencies = await get_sub_assembly_goods_dependencies_service(id);
    res.json(getSuccess(dependencies));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function delete_sub_assembly_goods(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { cascade } = req.query;
    
    // Convert cascade query parameter to boolean
    const shouldCascade = cascade === 'true' || cascade === '1';
    
    await delete_sub_assembly_goods_service(id, shouldCascade);
    
    if (shouldCascade) {
      res.json(getSuccess("Sub assembly good and related inventory records deleted successfully"));
    } else {
      res.json(getSuccess("Sub assembly good deleted successfully"));
    }
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function create_sub_assembly_goods_inward(req: Request, res: Response, next: NextFunction) {
  try {
    const data = req.body;
    await create_sub_assembly_goods_inward_service(data);
    res.json(getSuccess("Sub Assembly Goods Inward entry created successfully"));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_sub_assembly_goods_inward(req: Request, res: Response, next: NextFunction) {
  try {
    const goods = await get_sub_assembly_goods_inward_service();
    res.json(getSuccess(goods));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
} 