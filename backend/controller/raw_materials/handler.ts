import { Request, Response, NextFunction } from "express";
import { create_raw_material_service, get_raw_materials_service, get_raw_material_by_id_service, update_raw_material_service, delete_raw_material_service, create_used_entry_service, get_used_entries_service, get_raw_material_dependencies_service } from "./service";
import { getSuccess } from "../../utils/httpResponses";
import { getBadRequest } from "../../utils/httpErrors";

export async function create_raw_material(req: Request, res: Response, next: NextFunction) {
  try {
    const data = req.body;
    await create_raw_material_service(data);
    res.json(getSuccess("Raw material created successfully"));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_raw_materials(req: Request, res: Response, next: NextFunction) {
  try {
    const materials = await get_raw_materials_service();
    res.json(getSuccess(materials));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_raw_material_by_id(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const material = await get_raw_material_by_id_service(id);
    if (!material) {
      res.status(404).json(getBadRequest("Raw material not found"));
      return;
    }
    res.json(getSuccess(material));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function update_raw_material(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = req.body;
    await update_raw_material_service(id, data);
    res.json(getSuccess("Raw material updated successfully"));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_raw_material_dependencies(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const dependencies = await get_raw_material_dependencies_service(id);
    res.json(getSuccess(dependencies));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function delete_raw_material(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { cascade } = req.query;
    
    // Convert cascade query parameter to boolean
    const shouldCascade = cascade === 'true' || cascade === '1';
    
    await delete_raw_material_service(id, shouldCascade);
    
    if (shouldCascade) {
      res.json(getSuccess("Raw material and related inventory records deleted successfully"));
    } else {
      res.json(getSuccess("Raw material deleted successfully"));
    }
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