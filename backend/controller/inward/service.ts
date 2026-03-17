import db from "../../utils/db";
import { CREATE_INWARD_STOCK, GET_ALL_INWARD_STOCK, GET_RAW_MATERIAL_INWARD, GET_RAW_MATERIAL_INWARD_BY_ID } from "./sql";

export async function createInwardRawMaterialService(data: any) {
  // Insert a new row into inventory with all fields from the schema
  const [result] = await db.query(CREATE_INWARD_STOCK, [
    data.item_code || '',
    data.name || '',
    data.purchase_rate || 0,
    data.mrp || 0,
    data.gst || 0,
    data.discount || 0,
    data.unit_of_measurement || '',
    data.quantity || 0, /* inward_quantity */
    0, /* used_quantity */
    0, /* disposed_quantity */
    0, /* recovery_quantity */
    data.supplier_name || '',
    data.inward_date || new Date().toISOString().slice(0, 10),
    data.inward_location || '',
    data.supplier_batch_no || '',
    data.self_batch_no || '',
    data.conversion || '',
    data.reason_to_dispose || '',
    data.note || '',
    data.customer_name || '',
    data.gross_amount || data.quantity || 0,
    data.approve_grn || 'no',
    data.inventory_type_id || 4,
    data.item_type_id || 1
  ]);
  return (result as any).insertId;
}

export async function getAllInwardStockService() {
  const [rows] = await db.query(GET_ALL_INWARD_STOCK);
  return rows;
}

export async function getRawMaterialInwardService() {
  const [rows] = await db.query(GET_RAW_MATERIAL_INWARD);
  return rows;
}

export async function getRawMaterialInwardByIdService(id: string | number) {
  const [rows] = await db.query(GET_RAW_MATERIAL_INWARD_BY_ID, [id]);
  return (rows as any[])[0] || null;
}

export async function getBatchNumbersByItemCodeService(item_code: string) {
  const [rows] = await db.query(
    require("./sql").GET_BATCH_NUMBERS_BY_ITEM_CODE,
    [item_code]
  );
  return rows;
}

export async function getUniqueRawMaterialsFromInventoryService() {
  const [rows] = await db.query(require("./sql").GET_UNIQUE_RAW_MATERIALS_FROM_INVENTORY);
  return rows;
} 