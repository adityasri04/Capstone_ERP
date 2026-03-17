import { Request, Response, NextFunction } from "express";
import { createInwardRawMaterialService, getAllInwardStockService, getRawMaterialInwardService, getRawMaterialInwardByIdService, getBatchNumbersByItemCodeService, getUniqueRawMaterialsFromInventoryService } from "./service";
import { getSuccess } from "../../utils/httpResponses";
import { getBadRequest } from "../../utils/httpErrors";

export async function createInwardRawMaterial(req: Request, res: Response, next: NextFunction) {
  try {
    const inwardId = await createInwardRawMaterialService(req.body);
    res.json(getSuccess({ inward_id: inwardId, message: "Inward entry created successfully" }));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function getAllInwardStock(req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await getAllInwardStockService();
    res.json(getSuccess(rows));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function createInwardPackingMaterial(req: Request, res: Response, next: NextFunction) {
  try {
    const data = { 
      ...req.body, 
      inventory_type_id: 4, // 4 = Inward Stock for Packing Material
      item_type_id: 7 // 7 = Packing Material
    };
    const inwardId = await createInwardRawMaterialService(data);
    res.json(getSuccess({ inward_id: inwardId, message: "Packing Material Inward entry created successfully" }));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function getAllInwardPackingMaterial(req: Request, res: Response, next: NextFunction) {
  try {
    const allRows = await getAllInwardStockService();
    // Filter for Inward Stock (inventory_type_id = 4) and Packing Material (item_type_id = 7)
    const rows = Array.isArray(allRows) ? allRows.filter((row: any) => 
      row.inventory_type_id === 4 && row.item_type_id === 7
    ) : [];
    res.json(getSuccess(rows));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function createInwardFinishedGoods(req: Request, res: Response, next: NextFunction) {
  try {
    const data = { ...req.body, inventory_type_id: 4 }; // 4 = Inward Stock (Inward AR)
    const inwardId = await createInwardRawMaterialService(data);
    res.json(getSuccess({ inward_id: inwardId, message: "Finished Goods Inward entry created successfully" }));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function getAllInwardFinishedGoods(req: Request, res: Response, next: NextFunction) {
  try {
    const allRows = await getAllInwardStockService();
    let rows: any[] = [];
    if (Array.isArray(allRows)) {
      if (Array.isArray(allRows[0])) {
        rows = allRows[0];
      } else {
        rows = allRows;
      }
    }
    const inventoryTypeId = req.query.inventory_type_id ? Number(req.query.inventory_type_id) : null;
    const itemTypeId = req.query.item_type_id ? Number(req.query.item_type_id) : null;
    if (inventoryTypeId) {
      rows = rows.filter((row: any) => row.inventory_type_id === inventoryTypeId);
    }
    if (itemTypeId) {
      rows = rows.filter((row: any) => row.item_type_id === itemTypeId);
    }
    // Map fields for frontend compatibility
    const mappedRows = rows.map((row: any) => ({
      ...row,
      name: row.name || row.item_name || '',
      gross_amount: row.gross_amount || row.quantity || '',
    }));
    console.log('Filtered Finished Goods rows:', mappedRows);
    res.json(getSuccess(mappedRows));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function createInwardInternalConsumables(req: Request, res: Response, next: NextFunction) {
  try {
    // Accept inventory_type_id and item_type_id from the payload, do not hardcode
    const data = { ...req.body };
    const inwardId = await createInwardRawMaterialService(data);
    res.json(getSuccess({ inward_id: inwardId, message: "Internal Consumables Inward entry created successfully" }));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function getAllInwardInternalConsumables(req: Request, res: Response, next: NextFunction) {
  try {
    const allRows = await getAllInwardStockService();
    // Return all rows with item_type_id === 3 (Internal Consumables)
    let rows = Array.isArray(allRows) ? allRows.filter((row: any) => row.item_type_id === 3) : [];
    // Map fields for frontend compatibility
    const mappedRows = rows.map((row: any) => ({
      ...row,
      id: row.id || row.item_id,
      item_name: row.name || row.item_name || '',
      qty_used: row.gross_amount || row.quantity || '',
      self_batch_no: row.self_batch_no || '',
      inward_location: row.inward_location || '',
      inward_date: row.inward_date || '',
      vendor: row.supplier_name || row.default_vendor || '',
      // Add more mappings as needed for other columns
    }));
    console.log('Returning rows:', mappedRows);
    res.json(getSuccess(mappedRows));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function getRawMaterialInward(req: Request, res: Response, next: NextFunction) {
  try {
    const rowsRaw = await getRawMaterialInwardService();
    const rows = Array.isArray(rowsRaw) ? rowsRaw : [];
    // Map fields for frontend compatibility with proper data from joined query
    const mappedRows = rows.map((row: any) => ({
      id: row.id,
      // Use master item name if available, fallback to inventory name
      name: row.master_item_name || row.name || row.item_name || '',
      item_code: row.item_code || '',
      item_name: row.master_item_name || row.name || row.item_name || '',
      short_name: row.short_name || '',
      // Quantity from inventory table
      quantity: row.quantity || row.gross_amount || 0,
      gross_amount: row.gross_amount || row.quantity || 0,
      // Location and date information
      inward_date: row.inward_date || '',
      inward_location: row.inward_location || '',
      // Supplier information
      supplier_name: row.supplier_name || '',
      // Batch information
      supplier_batch_no: row.supplier_batch_no || '',
      self_batch_no: row.self_batch_no || '',
      // Pricing information
      purchase_rate: row.purchase_rate || 0,
      mrp: row.mrp || 0,
      gst: row.gst || 0,
      discount: row.discount || 0,
      purchase_value: row.purchase_rate || 0,
      mrp_per_kg: row.mrp || 0,
      // Unit of measurement
      unit_of_measurement: row.unit_of_measurement || '',
      uom: row.unit_of_measurement || '',
      // Item master additional fields
      item_category: row.item_category || '',
      pack_size: row.pack_size || '',
      minimum_alert_level: row.minimum_alert_level || 0,
      hsn_code: row.hsn_code || '',
      shelf_life: row.shelf_life || '',
      sub_assembly_type: row.sub_assembly_type || '',
      bom_available: row.bom_available || 'No',
      parent_product: row.parent_product || '',
      stage_description: row.stage_description || '',
      process_pending: row.process_pending || '',
      in_stock_but_unused: row.in_stock_but_unused || 'No',
      batch_controlled: row.batch_controlled || 'No',
      quality_check_required: row.quality_check_required || 'No',
      // Inventory type and item type
      inventory_type_id: row.inventory_type_id || 4,
      item_type_id: row.item_type_id || 1,
      // Additional fields for compatibility
      material_type: 'Raw Material',
      type_name: 'Raw Material',
      stock_type: 'Inward Stock',
      // Include all other DB fields for flexibility
      ...row
    }));
    res.json(getSuccess(mappedRows));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function getRawMaterialInwardById(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const row = await getRawMaterialInwardByIdService(id);
    res.json(getSuccess(row));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function getBatchNumbersByItemCode(req: Request, res: Response, next: NextFunction) {
  try {
    const { item_code } = req.params;
    if (!item_code) {
      res.status(400).json(getBadRequest("item_code is required"));
      return;
    }
    const rows = await getBatchNumbersByItemCodeService(item_code);
    res.json(getSuccess(rows));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
}

export async function getUniqueRawMaterialsFromInventory(req: Request, res: Response, next: NextFunction) {
  try {
    const rows = await getUniqueRawMaterialsFromInventoryService();
    res.json(getSuccess(rows));
  } catch (err) {
    next(getBadRequest(String(err)));
  }
} 