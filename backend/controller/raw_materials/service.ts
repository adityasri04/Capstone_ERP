import db from "../../utils/db";
import { CREATE_RAW_MATERIAL, GET_RAW_MATERIALS, GET_RAW_MATERIAL_BY_ID, UPDATE_RAW_MATERIAL, DELETE_RAW_MATERIAL } from "./sql";
import { item_master } from "../../types/item_master";
import { CREATE_USED_ENTRY, GET_USED_ENTRIES } from "./sql";
import { getItemMasterDependencies, deleteItemMasterRecord } from "../../utils/itemMasterDelete";

export async function create_raw_material_service(data: any) {
  const result = await db.query(CREATE_RAW_MATERIAL, [
    data.item_type || null,
    data.name,
    data.purchase_rate ? parseFloat(data.purchase_rate) : null,
    data.mrp ? parseFloat(data.mrp) : null,
    data.gst ? parseFloat(data.gst) : null,
    data.discount ? parseFloat(data.discount) : null,
    data.unit_of_measurement || null,
    data.minimum_alert_level ? parseInt(data.minimum_alert_level) : null,
    data.category || null,
    data.conversion || null,
  ]);
  return result;
}

export async function get_raw_materials_service() {
  const [rows] = await db.query(GET_RAW_MATERIALS);
  return rows;
}

export async function get_raw_material_by_id_service(item_id: string | number) {
  const [rows] = await db.query(GET_RAW_MATERIAL_BY_ID, [item_id]);
  return (rows as any[])[0] || null;
}

export async function update_raw_material_service(item_id: string | number, data: any) {
  const result = await db.query(UPDATE_RAW_MATERIAL, [
    data.item_type || null,
    data.item_group || null,
    data.item_code || null,
    data.item_name || null,
    data.short_name || null,
    data.item_category || null,
    data.purchase_rate ? parseFloat(data.purchase_rate) : null,
    data.mrp ? parseFloat(data.mrp) : null,
    data.gst ? parseFloat(data.gst) : null,
    data.discount ? parseFloat(data.discount) : null,
    data.price ? parseFloat(data.price) : null,
    data.unit_of_measurement || null,
    data.pack_size || null,
    data.minimum_alert_level ? parseInt(data.minimum_alert_level) : null,
    data.conversion || null,
    data.hsn_code || null,
    data.default_vendor || null,
    data.shelf_life || null,
    data.sub_assembly_type || null,
    data.bom_available || null,
    data.parent_product || null,
    data.stage_description || null,
    data.process_pending || null,
    data.in_stock_but_unused || null,
    data.batch_controlled || null,
    data.quality_check_required || null,
    item_id
  ]);
  return result;
}

export async function get_raw_material_dependencies_service(item_id: string | number) {
  return await getItemMasterDependencies(item_id, 1); // 1 = Raw Material
}

export async function delete_raw_material_service(item_id: string | number, cascade: boolean = false) {
  await deleteItemMasterRecord(item_id, 1, cascade); // 1 = Raw Material
}

export async function create_used_entry_service(data: any) {
  const result = await db.query(
    CREATE_USED_ENTRY,
    [
      data.item_code,
      data.name,
      data.purchase_rate,
      data.mrp,
      data.gst,
      data.discount,
      data.unit_of_measurement,
      data.quantity,
      data.supplier_name,
      data.inward_date,
      data.inward_location,
      data.supplier_batch_no,
      data.self_batch_no,
      data.conversion,
      data.inventory_type_id || 1 // Default to 1 for raw materials if not specified
    ]
  );
  return result;
}

export async function get_used_entries_service(inventory_type_id?: number) {
  const query = inventory_type_id 
    ? `SELECT * FROM used WHERE inventory_type_id = ?`
    : `SELECT * FROM used WHERE inventory_type_id = 1`;
  const params = inventory_type_id ? [inventory_type_id] : [];
  const [rows] = await db.query(query, params);
  return rows;
} 