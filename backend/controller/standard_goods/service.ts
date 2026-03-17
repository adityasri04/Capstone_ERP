import db from "../../utils/db";
import { CREATE_STANDARD_GOODS, GET_STANDARD_GOODS, GET_STANDARD_GOODS_BY_ID, UPDATE_STANDARD_GOODS, DELETE_STANDARD_GOODS } from "./sql";
import { standard_goods } from "../../types/standard_goods";
import { getItemMasterDependencies, deleteItemMasterRecord } from "../../utils/itemMasterDelete";

export async function create_standard_goods_service(data: any) {
  const result = await db.query(CREATE_STANDARD_GOODS, [
    data.item_code,
    data.item_name,
    data.item_category || null,
    data.item_group || null,
    data.hsn_sac_code || null,
    data.price ? parseFloat(data.price) : null,
    data.default_vendor || null,
    data.category || null,
  ]);
  return result;
}

export async function get_standard_goods_service() {
  const [rows] = await db.query(GET_STANDARD_GOODS);
  return rows;
}

export async function get_standard_goods_by_id_service(id: string | number) {
  const [rows] = await db.query(GET_STANDARD_GOODS_BY_ID, [id]);
  return (rows as any[])[0] || null;
}

export async function update_standard_goods_service(id: string | number, data: any) {
  const result = await db.query(UPDATE_STANDARD_GOODS, [
    data.item_code || null,
    data.item_name,
    data.item_category || null,
    data.item_group || null,
    data.hsn_sac_code || null,
    data.price ? parseFloat(data.price) : null,
    data.default_vendor || null,
    data.category || null,
    id
  ]);
  return result;
}

export async function get_standard_goods_dependencies_service(item_id: string | number) {
  return await getItemMasterDependencies(item_id, 2); // 2 = Standard Goods
}

export async function delete_standard_goods_service(item_id: string | number, cascade: boolean = false) {
  await deleteItemMasterRecord(item_id, 2, cascade); // 2 = Standard Goods
} 