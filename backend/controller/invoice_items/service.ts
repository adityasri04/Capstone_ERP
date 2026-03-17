import db from "../../utils/db";
import { CREATE_INVOICE_ITEM, GET_INVOICE_ITEMS, GET_INVOICE_ITEM_BY_ID, UPDATE_INVOICE_ITEM, DELETE_INVOICE_ITEM } from "./sql";

// Helper function to recalculate invoice total
// const recalculateInvoiceTotal = async (invoiceId: number) => {
//   try {
//     console.log("Recalculating invoice total for invoice ID:", invoiceId);
    
//     // Get all invoice items for this invoice
//     const [itemRows] = await db.query(`
//       SELECT grand_total FROM invoice_items 
//       WHERE invoice_id = ? 
//       ORDER BY id ASC
//     `, [invoiceId]);
    
//     console.log("Invoice items for total calculation:", itemRows);
    
//     // Calculate total from invoice items
//     let calculatedTotal = 0;
//     if (Array.isArray(itemRows) && itemRows.length > 0) {
//       calculatedTotal = itemRows.reduce((sum: number, item: any) => {
//         const itemTotal = parseFloat(item.grand_total) || 0;
//         console.log(`Adding item total: ${itemTotal} to sum: ${sum}`);
//         return sum + itemTotal;
//       }, 0);
//     }
    
//     console.log("Calculated total:", calculatedTotal);
    
//     // Update the invoice total
//     const [updateResult] = await db.query(`
//       UPDATE invoices 
//       SET invoice_total = ?, updated_at = NOW() 
//       WHERE id = ?
//     `, [calculatedTotal, invoiceId]);
    
//     console.log("Invoice total updated to:", calculatedTotal);
//     return calculatedTotal;
//   } catch (error) {
//     console.error("Error recalculating invoice total:", error);
//     throw error;
//   }
// };

export const createInvoiceItemService = async (data: any) => {
  try {
    console.log("Creating invoice item with data:", data);
    const invoiceItemData = {
      invoice_id: data.invoice_id,
      item_name: data.item_name,
      hsn_code: data.hsn_code,
      quantity: Number(data.quantity) || 0,
      unit: data.unit || null,
      rate: Number(data.rate) || 0
    };
    console.log("Processed invoice item data:", invoiceItemData);
    
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      
      // Insert the item
      const [result] = await connection.query(CREATE_INVOICE_ITEM, [
        invoiceItemData.invoice_id, invoiceItemData.item_name, invoiceItemData.hsn_code,
        invoiceItemData.quantity, invoiceItemData.unit, invoiceItemData.rate
      ]);
      console.log("Invoice item created successfully:", result);
      
      // Recalculate invoice total
      await connection.query(`
        UPDATE invoices
        SET total = (
          SELECT COALESCE(SUM(amount), 0)
          FROM invoice_items
          WHERE invoice_id = ?
        )
        WHERE id = ?
      `, [data.invoice_id, data.invoice_id]);
      
      await connection.commit();
      return { id: (result as any).insertId, ...invoiceItemData };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) { 
    console.error("Error creating invoice item:", error); 
    throw error; 
  }
};

export const getInvoiceItemsService = async (invoiceId?: number) => {
  try {
    console.log("Fetching invoice items, invoice_id:", invoiceId);
    
    let query: string;
    let params: any[] = [];
    
    if (invoiceId) {
      query = `
        SELECT 
          id, invoice_id, item_name, hsn_code, quantity, unit, rate, amount
        FROM invoice_items
        WHERE invoice_id = ?
        ORDER BY id DESC
      `;
      params = [invoiceId];
      console.log("Using filtered query:", query, "with params:", params);
    } else {
      query = GET_INVOICE_ITEMS;
      console.log("Using unfiltered query:", query);
    }
    
    console.log("Executing database query:", query);
    const [rows] = await db.query(query, params);
    console.log("Database query result:", rows);
    console.log("Number of rows returned:", Array.isArray(rows) ? rows.length : 'Not an array');
    
    if (Array.isArray(rows)) {
      console.log("First row sample:", rows[0]);
    }
    
    return rows;
  } catch (error) {
    console.error("Error retrieving invoice items:", error);
    console.error("Error details:", error);
    throw error;
  }
};

export const getInvoiceItemByIdService = async (id: number) => {
  try {
    console.log("Fetching invoice item with ID:", id);
    const [rows] = await db.query(GET_INVOICE_ITEM_BY_ID, [id]);
    return (rows as any[])[0];
  } catch (error) {
    console.error("Error retrieving invoice item:", error);
    throw error;
  }
};

export const updateInvoiceItemService = async (id: number, data: any) => {
  try {
    console.log("Updating invoice item with ID:", id, "data:", data);
    
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      
      // Get invoice_id before updating
      const [rows] = await connection.query("SELECT invoice_id FROM invoice_items WHERE id = ?", [id]);
      const invoiceId = Array.isArray(rows) && rows.length > 0 ? (rows[0] as any).invoice_id : null;
      
      if (!invoiceId) {
        throw new Error("Invoice item not found");
      }
      
      // Update the item
      const [result] = await connection.query(UPDATE_INVOICE_ITEM, [
        data.item_name, data.hsn_code, data.quantity, data.unit, data.rate, id
      ]);
      console.log("Invoice item updated successfully:", result);
      
      // Recalculate invoice total
      await connection.query(`
        UPDATE invoices
        SET total = (
          SELECT COALESCE(SUM(amount), 0)
          FROM invoice_items
          WHERE invoice_id = ?
        )
        WHERE id = ?
      `, [invoiceId, invoiceId]);
      
      await connection.commit();
      return { id, ...data };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) { 
    console.error("Error updating invoice item:", error); 
    throw error; 
  }
};

export const deleteInvoiceItemService = async (id: number) => {
  try {
    console.log("Deleting invoice item with ID:", id);
    
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      
      // Get invoice_id before deleting
      const [rows] = await connection.query("SELECT invoice_id FROM invoice_items WHERE id = ?", [id]);
      const invoiceId = Array.isArray(rows) && rows.length > 0 ? (rows[0] as any).invoice_id : null;
      
      if (!invoiceId) {
        throw new Error("Invoice item not found");
      }
      
      // Delete the item
      const [result] = await connection.query(DELETE_INVOICE_ITEM, [id]);
      console.log("Invoice item deleted successfully:", result);
      
      // Recalculate invoice total
      await connection.query(`
        UPDATE invoices
        SET total = (
          SELECT COALESCE(SUM(amount), 0)
          FROM invoice_items
          WHERE invoice_id = ?
        )
        WHERE id = ?
      `, [invoiceId, invoiceId]);
      
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) { 
    console.error("Error deleting invoice item:", error); 
    throw error; 
  }
};
