import db from "../../utils/db";
import { CREATE_SUB_ASSEMBLY_GOODS, GET_SUB_ASSEMBLY_GOODS, GET_SUB_ASSEMBLY_GOODS_BY_ID, UPDATE_SUB_ASSEMBLY_GOODS, DELETE_SUB_ASSEMBLY_GOODS } from "./sql";
import { CREATE_SUB_ASSEMBLY_GOODS_INWARD, GET_SUB_ASSEMBLY_GOODS_INWARD } from "./sql";
import { sub_assembly_goods } from "../../types/sub_assembly_goods";
import { getItemMasterDependencies, deleteItemMasterRecord } from "../../utils/itemMasterDelete";

export async function create_sub_assembly_goods_service(data: any) {
  const result = await db.query(CREATE_SUB_ASSEMBLY_GOODS, [
    4, // item_type for Sub Assembly Goods
    data.item_code,
    data.item_name,
    data.sub_assembly_type || null,
    data.uom || null,
    data.bom_available || null,
    data.parent_product || null,
    data.category || null,
    data.hsn_code || null,
  ]);
  return result;
}

export async function get_sub_assembly_goods_service() {
  const [rows] = await db.query(GET_SUB_ASSEMBLY_GOODS);
  return rows;
}

export async function get_sub_assembly_goods_by_id_service(id: string | number) {
  const [rows] = await db.query(GET_SUB_ASSEMBLY_GOODS_BY_ID, [id]);
  return (rows as any[])[0] || null;
}

export async function update_sub_assembly_goods_service(id: string | number, data: any) {
  const result = await db.query(UPDATE_SUB_ASSEMBLY_GOODS, [
    data.item_code || null,
    data.item_name,
    data.sub_assembly_type || null,
    data.uom || null,
    data.bom_available || null,
    data.parent_product || null,
    data.category || null,
    data.hsn_code || null,
    id
  ]);
  return result;
}

export async function get_sub_assembly_goods_dependencies_service(item_id: string | number) {
  return await getItemMasterDependencies(item_id, 4); // 4 = Sub Assembly Goods
}

export async function delete_sub_assembly_goods_service(item_id: string | number, cascade: boolean = false) {
  await deleteItemMasterRecord(item_id, 4, cascade); // 4 = Sub Assembly Goods
}

export async function create_sub_assembly_goods_inward_service(data: any) {
  const result = await db.query(CREATE_SUB_ASSEMBLY_GOODS_INWARD, [
    data.item_code,
    data.name,
    data.purchase_rate ?? null,
    data.mrp ?? null,
    data.gst ?? null,
    data.discount ?? null,
    data.unit_of_measurement ?? null,
    data.quantity,
    data.supplier_name ?? null,
    data.inward_date,
    data.inward_location ?? null,
    data.supplier_batch_no ?? null,
    data.self_batch_no ?? null,
    data.conversion ?? null,
    4 // inventory_type_id for sub assembly goods
  ]);
  return result;
}

export async function get_sub_assembly_goods_inward_service() {
  const [rows] = await db.query(GET_SUB_ASSEMBLY_GOODS_INWARD);
  return rows;
} 