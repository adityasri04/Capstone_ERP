import db from "../../utils/db";
import * as sql from "./sql";

export async function getAllClosedOrdersService() {
  const [rows] = await db.query(sql.GET_ALL_CLOSED_ORDERS);
  return rows;
}

export async function getClosedOrderByIdService(id: number) {
  const [rows] = await db.query(sql.GET_CLOSED_ORDER_BY_ID, [id]);
  const result = rows as any[];
  return result[0] || null;
}


