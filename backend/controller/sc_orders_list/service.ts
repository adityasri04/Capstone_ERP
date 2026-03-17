import db from "../../utils/db";
import {
  GET_ITEMS_BY_SALES_ORDER_ID,
  GET_ITEM_BY_ID,
  GET_NEXT_SR_NO,
  DELETE_ITEM,
  GET_ALL_ITEMS
} from "./sql";

// Interface for SC Order Item
interface SCOrderItem {
  id?: number;
  sales_order_id: number;
  sr_no: number;
  hsn_code: string;
  product_name: string;
  batch_no: string;
  quantity: number;
  mrp: number;
  rate: number;
  sgst: number;
  cgst: number;
  igst: number;
  total_gst_amount: number;
  amount: number;
}

// Get items by sales order ID
export async function getItemsBySalesOrderIdService(salesOrderId: number): Promise<SCOrderItem[]> {
  try {
    console.log(`Executing query: ${GET_ITEMS_BY_SALES_ORDER_ID} with salesOrderId: ${salesOrderId}`);
    const [rows] = await db.query(GET_ITEMS_BY_SALES_ORDER_ID, [salesOrderId]);
    console.log(`Database returned rows:`, rows);
    return rows as SCOrderItem[];
  } catch (error) {
    console.error(`Database error in getItemsBySalesOrderIdService:`, error);
    throw error;
  }
}

// Get item by ID
export async function getItemByIdService(id: number): Promise<SCOrderItem | null> {
  const [rows] = await db.query(GET_ITEM_BY_ID, [id]);
  const items = rows as SCOrderItem[];
  return items.length > 0 ? items[0] : null;
}

// Update createItemService to recalculate the total after adding an item
export async function createItemService(data: SCOrderItem): Promise<any> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // Get the next sr_no for this sales order
    const [srNoRows] = await db.query(GET_NEXT_SR_NO, [data.sales_order_id]);
    const nextSrNo = (srNoRows as any[])[0]?.next_sr_no || 1;

    // Create the data object with sr_no
    const insertData = {
      ...data,
      sr_no: nextSrNo
    };

    const fields = Object.keys(insertData).filter(key => key !== 'id' && key !== 'sgst' && key !== 'cgst' && key !== 'igst' && key !== 'total_gst_amount');
    const values = fields.map(key => (insertData as any)[key]);
    const placeholders = fields.map(() => '?').join(', ');
    const sql = `INSERT INTO sc_orders_list (${fields.join(', ')}) VALUES (${placeholders})`;
    
    const [result] = await connection.query(sql, values);
    
    // Update the total in the sales_closed_order table
    await connection.query(`
      UPDATE sales_closed_order
      SET total = (
        SELECT COALESCE(SUM(amount), 0)
        FROM sc_orders_list
        WHERE sales_order_id = ?
      )
      WHERE sales_closed_order_id = ?
    `, [data.sales_order_id, data.sales_order_id]);
    
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Get all items
export async function getAllItemsService(): Promise<SCOrderItem[]> {
  const [rows] = await db.query(GET_ALL_ITEMS);
  return rows as SCOrderItem[];
}

// Update updateItemService to recalculate the total after updating an item
export async function updateItemService(id: number, data: Partial<SCOrderItem>): Promise<any> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // Get the sales_order_id for this item
    const [itemRows] = await connection.query(GET_ITEM_BY_ID, [id]);
    const item = (itemRows as any[])[0];
    if (!item) throw new Error("Item not found");
    
    const salesOrderId = item.sales_order_id;
    
    const fields = Object.keys(data).filter(key => key !== 'id' && key !== 'sales_order_id' && key !== 'sgst' && key !== 'cgst' && key !== 'igst' && key !== 'total_gst_amount');
    const values = fields.map(key => (data as any)[key]);
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const sql = `UPDATE sc_orders_list SET ${setClause} WHERE id = ?`;
    
    await connection.query(sql, [...values, id]);
    
    // Update the total in the sales_closed_order table
    await connection.query(`
      UPDATE sales_closed_order
      SET total = (
        SELECT COALESCE(SUM(amount), 0)
        FROM sc_orders_list
        WHERE sales_order_id = ?
      )
      WHERE sales_closed_order_id = ?
    `, [salesOrderId, salesOrderId]);
    
    await connection.commit();
    return { success: true };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Update deleteItemService to recalculate the total after deleting an item
export async function deleteItemService(id: number): Promise<any> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // Get the sales_order_id for this item before deleting
    const [itemRows] = await connection.query(GET_ITEM_BY_ID, [id]);
    const item = (itemRows as any[])[0];
    if (!item) throw new Error("Item not found");
    
    const salesOrderId = item.sales_order_id;
    
    await connection.query(DELETE_ITEM, [id]);
    
    // Update the total in the sales_closed_order table
    await connection.query(`
      UPDATE sales_closed_order
      SET total = (
        SELECT COALESCE(SUM(amount), 0)
        FROM sc_orders_list
        WHERE sales_order_id = ?
      )
      WHERE sales_closed_order_id = ?
    `, [salesOrderId, salesOrderId]);
    
    await connection.commit();
    return { success: true };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}