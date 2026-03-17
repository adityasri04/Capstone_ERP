import db from "../../utils/db";
import { CREATE_SEMI_FURNISHED_GOODS, GET_SEMI_FURNISHED_GOODS, GET_SEMI_FURNISHED_GOODS_BY_ID, UPDATE_SEMI_FURNISHED_GOODS, DELETE_SEMI_FURNISHED_GOODS } from "./sql";
import { semi_furnished_goods } from "../../types/semi_furnished_goods";
import { CREATE_USED_ENTRY, GET_USED_ENTRIES } from "./sql";
import { getItemMasterDependencies, deleteItemMasterRecord } from "../../utils/itemMasterDelete";

export async function create_semi_furnished_goods_service(data: any) {
  const result = await db.query(CREATE_SEMI_FURNISHED_GOODS, [
    6, // item_type for Semi-Furnished Goods
    data.item_code,
    data.item_name,
    data.uom || null,
    data.stage_of_completion || null,
    data.process_pending || null,
    (data.batch_controlled === true || data.batch_controlled === 'Yes') ? 'Yes' : 'No',
    (data.quality_check_required === true || data.quality_check_required === 'Yes') ? 'Yes' : 'No',
    data.category || null,
    data.hsn_code || null,
    (data.is_stock_item === true || data.is_stock_item === 'Yes') ? 'Yes' : 'No',
  ]);
  return result;
}

export async function get_semi_furnished_goods_service() {
  const [rows] = await db.query(GET_SEMI_FURNISHED_GOODS);
  return rows;
}

export async function get_semi_furnished_goods_by_id_service(id: string | number) {
  const [rows] = await db.query(GET_SEMI_FURNISHED_GOODS_BY_ID, [id]);
  return (rows as any[])[0] || null;
}

export async function update_semi_furnished_goods_service(id: string | number, data: any) {
  const result = await db.query(UPDATE_SEMI_FURNISHED_GOODS, [
    data.item_code || null,
    data.item_name,
    data.stage_of_completion || null,
    data.uom || null,
    data.process_pending || null,
    (data.batch_controlled === true || data.batch_controlled === 'Yes') ? 'Yes' : 'No',
    (data.quality_check_required === true || data.quality_check_required === 'Yes') ? 'Yes' : 'No',
    data.category || null,
    data.hsn_code || null,
    (data.is_stock_item === true || data.is_stock_item === 'Yes') ? 'Yes' : 'No',
    id
  ]);
  return result;
}

export async function get_semi_furnished_goods_dependencies_service(item_id: string | number) {
  // Items are stored in item_master with item_type = 6
  return await getItemMasterDependencies(item_id, 6, "item_master");
}

export async function delete_semi_furnished_goods_service(item_id: string | number, cascade: boolean = false) {
  // Items are stored in item_master with item_type = 6
  await deleteItemMasterRecord(item_id, 6, cascade, "item_master");
}

export async function create_inward_entry_service(data: any) {
  const result = await db.query(
    `INSERT INTO inward_stock (
      item_code, name, purchase_rate, mrp, gst, discount, unit_of_measurement, quantity, supplier_name, inward_date, inward_location, supplier_batch_no, self_batch_no, conversion, inventory_type_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
      data.inventory_type_id
    ]
  );
  return result;
}

export async function get_inward_entries_service() {
  const [rows] = await db.query(`SELECT * FROM inward_stock WHERE inventory_type_id = ?`, [2]); // 2 for semi furnished goods
  return rows;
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
      2 // inventory_type_id for semi furnished goods
    ]
  );
  return result;
}

export async function get_used_entries_service() {
  const [rows] = await db.query(GET_USED_ENTRIES);
  return rows;
} 