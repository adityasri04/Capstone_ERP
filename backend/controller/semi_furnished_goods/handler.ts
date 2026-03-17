import { Request, Response, NextFunction } from "express";
import { create_semi_furnished_goods_service, get_semi_furnished_goods_service, get_semi_furnished_goods_by_id_service, update_semi_furnished_goods_service, delete_semi_furnished_goods_service, create_inward_entry_service, get_inward_entries_service, create_used_entry_service, get_used_entries_service, get_semi_furnished_goods_dependencies_service } from "./service";
import { getSuccess, getCreated } from "../../utils/httpResponses";
import { getBadRequest } from "../../utils/httpErrors";

export async function create_semi_furnished_goods(req: Request, res: Response, next: NextFunction) {
  try {
    const data = req.body;
    const result: any = await create_semi_furnished_goods_service(data);
    const insertId = result?.[0]?.insertId ?? result?.insertId;
    res.status(201).json(getCreated({ id: insertId }, "Semi Furnished Good created successfully"));
  } catch (err: any) {
    console.error("Error creating semi furnished goods:", {
      body: req.body,
      error: err,
      stack: err?.stack,
    });
    next(getBadRequest(String(err)));
  }
}

export async function get_semi_furnished_goods(req: Request, res: Response, next: NextFunction) {
  try {
    const goods = await get_semi_furnished_goods_service();
    res.json(getSuccess(goods));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_semi_furnished_goods_by_id(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const good = await get_semi_furnished_goods_by_id_service(id);
    if (!good) {
      res.status(404).json(getBadRequest("Semi furnished good not found"));
      return;
    }
    res.json(getSuccess(good));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function update_semi_furnished_goods(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = req.body;
    await update_semi_furnished_goods_service(id, data);
    res.json(getSuccess({ id }, "Semi furnished good updated successfully"));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_semi_furnished_goods_dependencies(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const dependencies = await get_semi_furnished_goods_dependencies_service(id);
    res.json(getSuccess(dependencies));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function delete_semi_furnished_goods(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { cascade } = req.query;
    
    // Convert cascade query parameter to boolean
    const shouldCascade = cascade === 'true' || cascade === '1';
    
    await delete_semi_furnished_goods_service(id, shouldCascade);
    
    if (shouldCascade) {
      res.json(getSuccess("Semi furnished good and related inventory records deleted successfully"));
    } else {
      res.json(getSuccess("Semi furnished good deleted successfully"));
    }
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function create_inward_entry(req: Request, res: Response, next: NextFunction) {
  try {
    const data = req.body;
    await create_inward_entry_service(data);
    res.json(getSuccess("Inward entry created successfully"));
  } catch (err: any) {
    console.error("Error creating inward entry:", {
      body: req.body,
      error: err,
      stack: err?.stack,
    });
    next(getBadRequest(String(err)));
  }
}

export async function get_inward_entries(req: Request, res: Response, next: NextFunction) {
  try {
    const entries = await get_inward_entries_service();
    res.json(getSuccess(entries));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function create_used_entry(req: Request, res: Response, next: NextFunction) {
  try {
    const data = req.body;
    await create_used_entry_service(data);
    res.json(getSuccess("Used entry created successfully"));
  } catch (err: any) {
    console.error("Error creating used entry:", {
      body: req.body,
      error: err,
      stack: err?.stack,
    });
    next(getBadRequest(String(err)));
  }
}

export async function get_used_entries(req: Request, res: Response, next: NextFunction) {
  try {
    const entries = await get_used_entries_service();
    res.json(getSuccess(entries));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
} 