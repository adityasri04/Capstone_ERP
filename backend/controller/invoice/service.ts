import db from "../../utils/db";
import { CREATE_INVOICE, GET_INVOICES, GET_INVOICES_BY_SALES_ORDER, GET_INVOICE_BY_ID, UPDATE_INVOICE, DELETE_INVOICE, UPDATE_INVOICE_EWAY_NO, UPDATE_INVOICE_TOTAL } from "./sql";

export const createInvoiceService = async (data: any) => {
  try {
    console.log("Creating invoice with data:", data);
    
    // Validate that sales_closed_order_id is provided for proper invoice isolation
    if (!data.sales_closed_order_id) {
      throw new Error("sales_closed_order_id is required to ensure invoices are properly linked to their sales order");
    }
    
    // Validate that the sales_closed_order_id exists in the sales_closed_order table
    const [salesOrderRows] = await db.query(
      "SELECT sales_closed_order_id FROM sales_closed_order WHERE sales_closed_order_id = ?",
      [data.sales_closed_order_id]
    );
    
    if (!Array.isArray(salesOrderRows) || salesOrderRows.length === 0) {
      throw new Error(`sales_closed_order_id ${data.sales_closed_order_id} does not exist in the sales_closed_order table`);
    }
    
    const invoiceData = {
      invoice_type: data.invoice_type,
      customer_name: data.customer_name,
      dealer_name: data.dealer_name || null,
      end_customer_name: data.end_customer_name || null,
      customer_address: data.customer_address || data.address,
      customer_gstin: data.customer_gstin,
      order_details: data.order_details,
      invoice_no: data.invoice_no,
      invoice_date: data.invoice_date || data.date,
      reverse_charge: data.reverse_charge ? 1 : 0,
      transport_name: data.transport_name || null,
      vehicle_registration_no: data.vehicle_registration_no || null,
      date_of_supply: data.date_of_supply || null,
      place_of_supply: data.place_of_supply || null,
      site_engineer_name: data.site_engineer_name || null,
      site_engineer_visit_date: data.site_engineer_visit_date || null,
      total: 0, // Will be calculated when items are added
      pf: data.pf || data.pAndFNo || 0,
      cgst: data.cgst || 0,
      sgst: data.sgst || 0,
      igst: data.igst || 0,
      sales_closed_order_id: data.sales_closed_order_id,
      eway_no: data.eway_no || null,
      created_at: new Date(),
      updated_at: new Date()
    };

    console.log("Processed invoice data:", invoiceData);

    const [result] = await db.query(CREATE_INVOICE, [
      invoiceData.invoice_type,
      invoiceData.customer_name,
      invoiceData.dealer_name,
      invoiceData.end_customer_name,
      invoiceData.customer_address,
      invoiceData.customer_gstin,
      invoiceData.order_details,
      invoiceData.invoice_no,
      invoiceData.invoice_date,
      invoiceData.reverse_charge,
      invoiceData.transport_name,
      invoiceData.vehicle_registration_no,
      invoiceData.date_of_supply,
      invoiceData.place_of_supply,
      invoiceData.site_engineer_name,
      invoiceData.site_engineer_visit_date,
      invoiceData.total,
      invoiceData.pf,
      invoiceData.cgst,
      invoiceData.sgst,
      invoiceData.igst,
      invoiceData.sales_closed_order_id,
      invoiceData.created_at,
      invoiceData.updated_at,
      invoiceData.eway_no
    ]);

    console.log("Invoice created successfully:", result);
    return { id: (result as any).insertId, ...invoiceData };
  } catch (error) {
    console.error("Error creating invoice:", error);
    throw error;
  }
};

export const getInvoicesService = async (salesClosedOrderId?: number) => {
  try {
    console.log("Fetching invoices from database...");
    console.log("Sales closed order ID filter:", salesClosedOrderId);
    
    let query: string;
    let params: any[] = [];
    
    if (salesClosedOrderId !== undefined) {
      query = GET_INVOICES_BY_SALES_ORDER;
      params = [salesClosedOrderId];
      console.log("Using filtered query:", query);
    } else {
      query = GET_INVOICES;
      console.log("Using unfiltered query:", query);
    }
    
    console.log("SQL query:", query);
    console.log("Query parameters:", params);
    
    const [rows] = await db.query(query, params);
    console.log("Database query result:", rows);
    console.log("Number of rows returned:", Array.isArray(rows) ? rows.length : 'Not an array');
    if (Array.isArray(rows)) {
      console.log("First row sample:", rows[0]);
    }
    
    return rows;
  } catch (error) {
    console.error("Error retrieving invoices:", error);
    console.error("Error details:", error);
    throw error;
  }
};

export const getInvoiceByIdService = async (id: number) => {
  try {
    console.log("Fetching invoice by ID:", id);
    
    // First, get the invoice details
    const [invoiceRows] = await db.query(GET_INVOICE_BY_ID, [id]);
    if (!Array.isArray(invoiceRows) || invoiceRows.length === 0) {
      throw new Error("Invoice not found");
    }
    
    const invoice = invoiceRows[0] as any;
    console.log("Retrieved invoice:", invoice);
    
    // Now get all invoice items for this invoice
    const [itemRows] = await db.query(`
      SELECT id FROM invoice_items 
      WHERE invoice_id = ? 
      ORDER BY id ASC
    `, [id]);
    
    console.log("Retrieved invoice items:", itemRows);
    
    // // Calculate total from invoice items
    // let calculatedTotal = 0;
    // if (Array.isArray(itemRows) && itemRows.length > 0) {
    //   calculatedTotal = itemRows.reduce((sum: number, item: any) => {
    //     const itemTotal = parseFloat(item.grand_total) || 0;
    //     console.log(`Adding item ${item.id} total: ${itemTotal} to sum: ${sum}`);
    //     return sum + itemTotal;
    //   }, 0);
    // }
    
    // console.log("Calculated total from items:", calculatedTotal);
    // console.log("Current invoice total:", invoice.invoice_total);
    
    // // Update the invoice total if it's different from calculated total
    // if (Math.abs(calculatedTotal - parseFloat(invoice.invoice_total || 0)) > 0.01) {
    //   console.log("Updating invoice total from", invoice.invoice_total, "to", calculatedTotal);
      
    //   // const [updateResult] = await db.query(`
    //   //   UPDATE invoices 
    //   //   SET invoice_total = ?, updated_at = NOW() 
    //   //   WHERE id = ?
    //   // `, [calculatedTotal, id]);
      
    //   // console.log("Invoice total updated:", updateResult);
      
    //   // Update the invoice object with new total
    //   invoice.invoice_total = calculatedTotal;
    //   invoice.updated_at = new Date();
    // }
    
    return invoice;
  } catch (error) {
    console.error("Error retrieving invoice by ID:", error);
    throw error;
  }
};

export const updateInvoiceService = async (id: number, data: any) => {
  try {
    console.log("Updating invoice with ID:", id, "and data:", data);
    
    const updateData = {
      invoice_type: data.invoice_type,
      customer_name: data.customer_name,
      customer_address: data.customer_address || data.address,
      customer_gstin: data.customer_gstin,
      order_details: data.order_details,
      invoice_no: data.invoice_no,
      invoice_date: data.invoice_date || data.date,
      reverse_charge: data.reverse_charge ? 1 : 0,
      transport_name: data.transport_name || null,
      vehicle_registration_no: data.vehicle_registration_no || null,
      date_of_supply: data.date_of_supply || null,
      place_of_supply: data.place_of_supply || null,
      site_engineer_name: data.site_engineer_name || null,
      site_engineer_visit_date: data.site_engineer_visit_date || null,
      pf: data.pf || data.pAndFNo || 0,
      cgst: data.cgst || 0,
      sgst: data.sgst || 0,
      igst: data.igst || 0,
      eway_no: data.eway_no || null,
      updated_at: new Date()
    };

    const [result] = await db.query(UPDATE_INVOICE, [
      updateData.invoice_type,
      updateData.customer_name,
      updateData.customer_address,
      updateData.customer_gstin,
      updateData.order_details,
      updateData.invoice_no,
      updateData.invoice_date,
      updateData.reverse_charge,
      updateData.transport_name,
      updateData.vehicle_registration_no,
      updateData.date_of_supply,
      updateData.place_of_supply,
      updateData.site_engineer_name,
      updateData.site_engineer_visit_date,
      updateData.pf,
      updateData.cgst,
      updateData.sgst,
      updateData.igst,
      updateData.eway_no,
      updateData.updated_at,
      id
    ]);

    console.log("Invoice updated successfully:", result);
    return { id, ...updateData };
  } catch (error) {
    console.error("Error updating invoice:", error);
    throw error;
  }
};

export const deleteInvoiceService = async (id: number) => {
  try {
    const [result] = await db.query(DELETE_INVOICE, [id]);
    console.log("Invoice deleted successfully:", result);
    return result;
  } catch (error) {
    console.error("Error deleting invoice:", error);
    throw error;
  }
};

// Add new function to update just the E-way number
export const updateInvoiceEwayNoService = async (id: number, ewayNo: string) => {
  try {
    console.log("Updating E-way number for invoice ID:", id, "to:", ewayNo);
    const updated_at = new Date();
    const [result] = await db.query(UPDATE_INVOICE_EWAY_NO, [ewayNo, updated_at, id]);
    console.log("E-way number updated successfully:", result);
    return { id, eway_no: ewayNo, updated_at };
  } catch (error) {
    console.error("Error updating E-way number:", error);
    throw error;
  }
};

// Add function to recalculate the total based on item amounts
export const recalculateInvoiceTotalService = async (invoiceId: number) => {
  try {
    console.log("Recalculating invoice total for invoice ID:", invoiceId);
    const [result] = await db.query(UPDATE_INVOICE_TOTAL, [invoiceId, invoiceId]);
    console.log("Invoice total recalculated successfully:", result);
    return { success: true };
  } catch (error) {
    console.error("Error recalculating invoice total:", error);
    throw error;
  }
};