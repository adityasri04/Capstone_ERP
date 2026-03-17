import db from "../../utils/db";
import { CREATE_INTERNAL_CONSUMABLES, GET_INTERNAL_CONSUMABLES, GET_INTERNAL_CONSUMABLES_BY_ID, UPDATE_INTERNAL_CONSUMABLES, DELETE_INTERNAL_CONSUMABLES } from "./sql";
import { internal_consumables } from "../../types/internal_consumables";
import { getItemMasterDependencies, deleteItemMasterRecord } from "../../utils/itemMasterDelete";

export async function create_internal_consumables_service(data: any) {
  const result = await db.query(CREATE_INTERNAL_CONSUMABLES, [
    data.item_code,
    data.item_name,
    data.item_category || null,
    data.item_group || null,
    data.hsn_sac_code || null,
    data.price ? parseFloat(data.price) : null,
    data.default_vendor || null,
    data.shelf_life || null,
  ]);
  return result;
}

export async function get_internal_consumables_service() {
  const [rows] = await db.query(GET_INTERNAL_CONSUMABLES);
  return rows;
}

export async function get_internal_consumables_by_id_service(id: string | number) {
  const [rows] = await db.query(GET_INTERNAL_CONSUMABLES_BY_ID, [id]);
  return (rows as any[])[0] || null;
}

export async function update_internal_consumables_service(id: string | number, data: any) {
  const result = await db.query(UPDATE_INTERNAL_CONSUMABLES, [
    data.item_code || null,
    data.item_name,
    data.item_category || null,
    data.item_group || null,
    data.hsn_sac_code || null,
    data.price ? parseFloat(data.price) : null,
    data.default_vendor || null,
    data.shelf_life ? parseInt(data.shelf_life) : null,
    id
  ]);
  return result;
}

export async function get_internal_consumables_dependencies_service(item_id: string | number) {
  return await getItemMasterDependencies(item_id, 3); // 3 = Internal Consumables
}

export async function delete_internal_consumables_service(item_id: string | number, cascade: boolean = false) {
  await deleteItemMasterRecord(item_id, 3, cascade); // 3 = Internal Consumables
} 