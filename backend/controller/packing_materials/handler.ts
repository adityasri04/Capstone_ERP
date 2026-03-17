import { Request, Response, NextFunction } from "express";
import { create_packing_material_service, get_packing_materials_service, get_packing_material_by_id_service, update_packing_material_service, delete_packing_material_service, create_packing_material_inward_entry_service, get_packing_material_inward_entries_service, get_packing_material_dependencies_service } from "./service";
import { create_used_entry_service as create_packing_material_used_entry_service, get_used_entries_service as get_packing_material_used_entries_service } from "../raw_materials/service";
import { getSuccess } from "../../utils/httpResponses";
import { getBadRequest } from "../../utils/httpErrors";

export async function create_packing_material(req: Request, res: Response, next: NextFunction) {
  try {
    const data = req.body;
    await create_packing_material_service(data);
    res.json(getSuccess("Packing material created successfully"));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_packing_materials(req: Request, res: Response, next: NextFunction) {
  try {
    const materials = await get_packing_materials_service();
    res.json(getSuccess(materials));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_packing_material_by_id(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const material = await get_packing_material_by_id_service(id);
    if (!material) {
      res.status(404).json(getBadRequest("Packing material not found for item_type 7"));
      return;
    }
    res.json(getSuccess(material));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function update_packing_material(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = req.body;
    await update_packing_material_service(id, data);
    res.json(getSuccess("Packing material updated successfully"));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function get_packing_material_dependencies(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const dependencies = await get_packing_material_dependencies_service(id);
    res.json(getSuccess(dependencies));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function delete_packing_material(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { cascade } = req.query;
    
    // Convert cascade query parameter to boolean
    const shouldCascade = cascade === 'true' || cascade === '1';
    
    await delete_packing_material_service(id, shouldCascade);
    
    if (shouldCascade) {
      res.json(getSuccess("Packing material and related inventory records deleted successfully"));
    } else {
      res.json(getSuccess("Packing material deleted successfully"));
    }
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function create_packing_material_used_entry(req: Request, res: Response, next: NextFunction) {
  try {
    const data = { 
      ...req.body, 
      inventory_type_id: 4, // 4 = Inward Stock for Packing Material
      item_type_id: 7 // 7 = Packing Material
    };
    await create_packing_material_inward_entry_service(data);
    res.json(getSuccess("Packing material inward entry created successfully"));
  } catch (err: any) {
    console.error("Error creating packing material inward entry:", {
      body: req.body,
      error: err,
      stack: err?.stack,
    });
    next(getBadRequest(String(err)));
  }
}

export async function get_packing_material_used_entries(req: Request, res: Response, next: NextFunction) {
  try {
    // Get inward entries for packing materials from the inventory table
    const entries = await get_packing_material_inward_entries_service();
    res.json(getSuccess(entries));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function create_packing_material_disposed_entry(req: Request, res: Response, next: NextFunction) {
  try {
    const data = { ...req.body, inventory_type_id: 2 }; // 2 = Disposal Stock for Packing Material
    await create_packing_material_used_entry_service(data);
    res.json(getSuccess("Packing material disposed entry created successfully"));
  } catch (err: any) {
    console.error("Error creating packing material disposed entry:", {
      body: req.body,
      error: err,
      stack: err?.stack,
    });
    next(getBadRequest(String(err)));
  }
}

export async function get_packing_material_disposed_entries(req: Request, res: Response, next: NextFunction) {
  try {
    // For now, return empty array since the 'used' table doesn't exist
    // TODO: Create the 'used' table or use the correct table name
    res.json(getSuccess([]));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
} 