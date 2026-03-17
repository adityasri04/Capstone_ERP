import db from "../../utils/db";
import { CREATE_PACKING_MATERIAL, GET_PACKING_MATERIALS, GET_PACKING_MATERIAL_BY_ID, UPDATE_PACKING_MATERIAL, DELETE_PACKING_MATERIAL } from "./sql";
import { packing_materials } from "../../types/packing_materials";
import { getItemMasterDependencies, deleteItemMasterRecord } from "../../utils/itemMasterDelete";

export async function create_packing_material_service(data: any) {
  const result = await db.query(CREATE_PACKING_MATERIAL, [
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

export async function get_packing_materials_service() {
  const [rows] = await db.query(GET_PACKING_MATERIALS);
  return rows;
}

export async function get_packing_material_by_id_service(item_id: string | number) {
  const [rows] = await db.query(GET_PACKING_MATERIAL_BY_ID, [item_id]);
  return (rows as any[])[0] || null;
}

export async function update_packing_material_service(item_id: string | number, data: any) {
  const result = await db.query(UPDATE_PACKING_MATERIAL, [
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

export async function get_packing_material_dependencies_service(item_id: string | number) {
  return await getItemMasterDependencies(item_id, 7); // 7 = Packing Material
}

export async function delete_packing_material_service(item_id: string | number, cascade: boolean = false) {
  await deleteItemMasterRecord(item_id, 7, cascade); // 7 = Packing Material
}

export async function create_packing_material_inward_entry_service(data: any) {
  const result = await db.query(
    `INSERT INTO inventory (
      item_code, name, purchase_rate, mrp, gst, discount, unit_of_measurement, 
      quantity, supplier_name, inward_date, inward_location, supplier_batch_no, 
      self_batch_no, conversion, reason_to_dispose, note, customer_name, 
      gross_amount, approve_grn, inventory_type_id, item_type_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.item_code || null,
      data.name || null,
      data.purchase_rate ? parseFloat(data.purchase_rate) : null,
      data.mrp ? parseFloat(data.mrp) : null,
      data.gst ? parseFloat(data.gst) : null,
      data.discount ? parseFloat(data.discount) : null,
      data.unit_of_measurement || null,
      data.quantity || null,
      data.supplier_name || null,
      data.inward_date || null,
      data.inward_location || null,
      data.supplier_batch_no || null,
      data.self_batch_no || null,
      data.conversion || null,
      data.reason_to_dispose || null,
      data.note || null,
      data.customer_name || null,
      data.gross_amount ? parseFloat(data.gross_amount) : null,
      data.approve_grn || 'no',
      data.inventory_type_id || 4, // Default to Inward Stock
      data.item_type_id || 7 // Default to Packing Material
    ]
  );
  return result;
}

export async function get_packing_material_inward_entries_service() {
  const [rows] = await db.query(
    `SELECT * FROM inventory WHERE inventory_type_id = 4 AND item_type_id = 7`
  );
  return rows;
} 