import db from "../../utils/db";
import * as sql from "./sql";

// GRN Services
export async function getAllGRNsService() {
  const [rows] = await db.query(sql.GET_ALL_GRNS);
  return rows;
}

export async function getGRNByIdService(grnId: number) {
  const [rows] = await db.query(sql.GET_GRN_BY_ID, [grnId]) as any;
  return rows[0];
}

export async function createGRNService(data: any) {
  // Format date to YYYY-MM-DD format for MySQL
  const formatDate = (dateString: string) => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      return date.toISOString().slice(0, 10); // YYYY-MM-DD format
    } catch (error) {
      console.error('Error formatting date:', error);
      return null;
    }
  };

  const values = [
    data.grn_no,
    formatDate(data.grn_date),
    data.purchase_order_no,
    data.invoice_no,
    data.supplier_name,
    data.transporter_name,
    data.approve_grn,
    data.inventory_id,
    data.rejected_qty,
    data.recieved_qty,
    data.ordered_qty,
    data.po_item_id
  ];
  
  const [result] = await db.query(sql.CREATE_GRN, values);
  return result;
}

export async function updateGRNService(grnId: number, data: any) {
  // Format date to YYYY-MM-DD format for MySQL
  const formatDate = (dateString: string) => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      return date.toISOString().slice(0, 10); // YYYY-MM-DD format
    } catch (error) {
      console.error('Error formatting date:', error);
      return null;
    }
  };

  const values = [
    data.grn_no,
    formatDate(data.grn_date),
    data.purchase_order_no,
    data.invoice_no,
    data.supplier_name,
    data.transporter_name,
    data.approve_grn,
    data.inventory_id,
    data.rejected_qty,
    data.recieved_qty,
    data.ordered_qty,
    data.po_item_id,
    grnId
  ];
  
  const [result] = await db.query(sql.UPDATE_GRN, values);
  return result;
}

export async function deleteGRNService(grnId: number) {
  const [result] = await db.query(sql.DELETE_GRN, [grnId]);
  return result;
}

export async function getGRNByInventoryIdService(inventoryId: number) {
  const [rows] = await db.query(sql.GET_GRN_BY_INVENTORY_ID, [inventoryId]) as any;
  return rows[0];
}
