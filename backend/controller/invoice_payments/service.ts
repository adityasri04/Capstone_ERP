import * as sql from "./sql";
import  db  from "../../utils/db";
import {
  Invoice,
  InvoiceItem,
  InvoicePayment,
  CreateInvoiceDTO,
  UpdateInvoiceDTO,
  CreateInvoiceItemDTO,
  UpdateInvoiceItemDTO,
  CreatePaymentDTO,
  UpdatePaymentDTO,
} from "../../types/invoice_payments";
import { formatDate } from "../../utils/datetime";

// ------------- INVOICE SERVICES -------------

export async function createInvoiceService(data: CreateInvoiceDTO): Promise<Invoice> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Set default values for new fields if not provided
    const paymentStatus = data.payment_status || null;
    const subStatus = data.sub_status || null;
    
    // Prepare current timestamp
    const now = new Date();
    
    // Insert invoice record
    const [result] = await connection.query(sql.CREATE_INVOICE, [
      data.invoice_type,
      subStatus,
      data.customer_name,
      data.dealer_name || null,
      data.end_customer_name || null,
      data.customer_address,
      data.customer_gstin,
      data.order_details,
      data.invoice_no,
      formatDate(data.invoice_date),
      data.due_date ? formatDate(data.due_date) : null,
      data.reverse_charge || false,
      data.transport_name,
      data.vehicle_registration_no,
      data.date_of_supply ? formatDate(data.date_of_supply) : null,
      data.place_of_supply,
      data.site_engineer_name,
      data.site_engineer_visit_date ? formatDate(data.site_engineer_visit_date) : null,
      data.total || 0,
      data.pf || 0,
      data.cgst || 0,
      data.sgst || 0,
      data.igst || 0,
      paymentStatus,
      data.sales_closed_order_id,
      now,
      now,
      data.eway_no
    ]);
    
    const invoiceId = (result as any).insertId;
    
    // Insert invoice items if provided
    if (data.items && data.items.length > 0) {
      for (const item of data.items) {
        await connection.query(sql.CREATE_INVOICE_ITEM, [
          invoiceId,
          item.item_name,
          item.hsn_code,
          item.quantity,
          item.unit,
          item.rate
        ]);
      }
      
      // Update invoice total based on items
      await connection.query(sql.UPDATE_INVOICE_TOTAL, [invoiceId, invoiceId]);
    }
    
    // Insert initial payment if provided
    if (data.payment) {
      await connection.query(sql.CREATE_PAYMENT, [
        invoiceId,
        data.payment.payment_received,
        formatDate(data.payment.received_date),
        data.payment.transaction_id,
        data.payment.payment_method,
        now,
        now
      ]);
      
      // Update payment status
      await connection.query(sql.UPDATE_PAYMENT_STATUS, [invoiceId]);
    }
    
    await connection.commit();
    
    // Get the created invoice with all details
    const invoice = await getInvoiceByIdService(invoiceId);
    if (!invoice) {
      throw new Error('Failed to retrieve the created invoice');
    }
    return invoice;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function getInvoicesService(): Promise<Invoice[]> {
  const [rows] = await db.query(sql.GET_INVOICES);
  return rows as Invoice[];
}

export async function getInvoiceByIdService(id: number): Promise<Invoice | null> {
  const [rows] = await db.query(sql.GET_INVOICE_BY_ID, [id]);
  const invoice = (rows as Invoice[])[0];
  
  if (!invoice) return null;
  
  // Get invoice items
  const [itemRows] = await db.query(sql.GET_INVOICE_ITEMS, [id]);
  invoice.items = itemRows as InvoiceItem[];
  
  // Get payments
  const [paymentRows] = await db.query(sql.GET_PAYMENTS_BY_INVOICE, [id]);
  invoice.payments = paymentRows as InvoicePayment[];
  
  return invoice;
}

export async function getInvoicesBySalesOrderService(salesOrderId: number): Promise<Invoice[]> {
  const [rows] = await db.query(sql.GET_INVOICES_BY_SALES_ORDER, [salesOrderId]);
  return rows as Invoice[];
}

export async function updateInvoiceService(id: number, data: UpdateInvoiceDTO): Promise<Invoice> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // Update invoice record
    await connection.query(sql.UPDATE_INVOICE, [
      data.invoice_type,
      data.sub_status || null,
      data.customer_name,
      data.dealer_name || null,
      data.end_customer_name || null,
      data.customer_address,
      data.customer_gstin,
      data.order_details,
      data.invoice_no,
      formatDate(data.invoice_date),
      data.due_date ? formatDate(data.due_date) : null,
      data.reverse_charge || false,
      data.transport_name,
      data.vehicle_registration_no,
      data.date_of_supply ? formatDate(data.date_of_supply) : null,
      data.place_of_supply,
      data.site_engineer_name,
      data.site_engineer_visit_date ? formatDate(data.site_engineer_visit_date) : null,
      data.pf || 0,
      data.cgst || 0,
      data.sgst || 0,
      data.igst || 0,
      data.eway_no,
      data.payment_status || null,
      new Date(),
      id
    ]);
    
    // Handle items if provided
    if (data.items && data.items.length > 0) {
      // First delete existing items
      await connection.query('DELETE FROM invoice_items WHERE invoice_id = ?', [id]);
      
      // Then insert new items
      for (const item of data.items) {
        await connection.query(sql.CREATE_INVOICE_ITEM, [
          id,
          item.item_name,
          item.hsn_code,
          item.quantity,
          item.unit,
          item.rate
        ]);
      }
      
      // Update invoice total based on items
      await connection.query(sql.UPDATE_INVOICE_TOTAL, [id, id]);
    }
    
    // Update payment status based on payments
    await connection.query(sql.UPDATE_PAYMENT_STATUS, [id]);
    
    await connection.commit();
    
    // Get the updated invoice with all details
    const invoice = await getInvoiceByIdService(id);
    return invoice as Invoice;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deleteInvoiceService(id: number): Promise<boolean> {
  const [result] = await db.query(sql.DELETE_INVOICE, [id]);
  return (result as any).affectedRows > 0;
}

export async function updateInvoiceEwayNoService(id: number, ewayNo: string): Promise<boolean> {
  const [result] = await db.query(sql.UPDATE_INVOICE_EWAY_NO, [
    ewayNo,
    new Date(),
    id
  ]);
  return (result as any).affectedRows > 0;
}

// ------------- INVOICE ITEMS SERVICES -------------

export async function createInvoiceItemService(data: CreateInvoiceItemDTO): Promise<InvoiceItem> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // Insert item
    const [result] = await connection.query(sql.CREATE_INVOICE_ITEM, [
      data.invoice_id,
      data.item_name,
      data.hsn_code,
      data.quantity,
      data.unit,
      data.rate
    ]);
    
    const itemId = (result as any).insertId;
    
    // Update invoice total
    await connection.query(sql.UPDATE_INVOICE_TOTAL, [data.invoice_id, data.invoice_id]);
    
    await connection.commit();
    
    // Get the created item
    const [rows] = await db.query(sql.GET_INVOICE_ITEM_BY_ID, [itemId]);
    return (rows as InvoiceItem[])[0];
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateInvoiceItemService(id: number, data: UpdateInvoiceItemDTO): Promise<InvoiceItem> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // Get invoice_id for the item
    const [itemRows] = await db.query(sql.GET_INVOICE_ITEM_BY_ID, [id]);
    const item = (itemRows as InvoiceItem[])[0];
    
    if (!item) {
      throw new Error('Invoice item not found');
    }
    
    // Update item
    await connection.query(sql.UPDATE_INVOICE_ITEM, [
      data.item_name,
      data.hsn_code,
      data.quantity,
      data.unit,
      data.rate,
      id
    ]);
    
    // Update invoice total
    await connection.query(sql.UPDATE_INVOICE_TOTAL, [item.invoice_id, item.invoice_id]);
    
    await connection.commit();
    
    // Get the updated item
    const [rows] = await db.query(sql.GET_INVOICE_ITEM_BY_ID, [id]);
    return (rows as InvoiceItem[])[0];
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deleteInvoiceItemService(id: number): Promise<boolean> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // Get invoice_id for the item
    const [itemRows] = await db.query(sql.GET_INVOICE_ITEM_BY_ID, [id]);
    const item = (itemRows as InvoiceItem[])[0];
    
    if (!item) {
      throw new Error('Invoice item not found');
    }
    
    // Delete the item
    const [result] = await db.query(sql.DELETE_INVOICE_ITEM, [id]);
    
    // Update invoice total
    await connection.query(sql.UPDATE_INVOICE_TOTAL, [item.invoice_id, item.invoice_id]);
    
    await connection.commit();
    
    return (result as any).affectedRows > 0;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// ------------- PAYMENT SERVICES -------------

export async function createPaymentService(data: CreatePaymentDTO): Promise<InvoicePayment> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    const now = new Date();
    
    // Insert payment record
    const [result] = await connection.query(sql.CREATE_PAYMENT, [
      data.invoice_id,
      data.payment_received,
      formatDate(data.received_date),
      data.transaction_id,
      data.payment_method,
      now,
      now
    ]);
    
    const paymentId = (result as any).insertId;
    
    // Update invoice payment status
    await connection.query(sql.UPDATE_PAYMENT_STATUS, [data.invoice_id]);
    
    await connection.commit();
    
    // Get the created payment
    const [rows] = await db.query(sql.GET_PAYMENT_BY_ID, [paymentId]);
    return (rows as InvoicePayment[])[0];
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function getPaymentsByInvoiceService(invoiceId: number): Promise<InvoicePayment[]> {
  const [rows] = await db.query(sql.GET_PAYMENTS_BY_INVOICE, [invoiceId]);
  return rows as InvoicePayment[];
}

export async function getPaymentByIdService(id: number): Promise<InvoicePayment | null> {
  const [rows] = await db.query(sql.GET_PAYMENT_BY_ID, [id]);
  return (rows as InvoicePayment[])[0] || null;
}

export async function updatePaymentService(id: number, data: UpdatePaymentDTO): Promise<InvoicePayment> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // Get payment details to find invoice_id
    const [paymentRows] = await db.query(sql.GET_PAYMENT_BY_ID, [id]);
    const payment = (paymentRows as InvoicePayment[])[0];
    
    if (!payment) {
      throw new Error('Payment not found');
    }
    
    // Update payment record
    await connection.query(sql.UPDATE_PAYMENT, [
      data.payment_received,
      formatDate(data.received_date),
      data.transaction_id,
      data.payment_method,
      new Date(),
      id
    ]);
    
    // Update invoice payment status
    await connection.query(sql.UPDATE_PAYMENT_STATUS, [payment.invoice_id]);
    
    await connection.commit();
    
    // Get the updated payment
    const [rows] = await db.query(sql.GET_PAYMENT_BY_ID, [id]);
    return (rows as InvoicePayment[])[0];
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deletePaymentService(id: number): Promise<boolean> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // Get payment details to find invoice_id
    const [paymentRows] = await db.query(sql.GET_PAYMENT_BY_ID, [id]);
    const payment = (paymentRows as InvoicePayment[])[0];
    
    if (!payment) {
      throw new Error('Payment not found');
    }
    
    // Delete the payment
    const [result] = await db.query(sql.DELETE_PAYMENT, [id]);
    
    // Update invoice payment status
    await connection.query(sql.UPDATE_PAYMENT_STATUS, [payment.invoice_id]);
    
    await connection.commit();
    
    return (result as any).affectedRows > 0;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function getPaymentSummaryService(invoiceId: number): Promise<any> {
  const [rows] = await db.query(sql.GET_PAYMENT_SUMMARY, [invoiceId]);
  return (rows as any[])[0] || { payment_count: 0, total_received: 0 };
}

export async function getOverdueInvoicesService(): Promise<Invoice[]> {
  const [rows] = await db.query(sql.GET_OVERDUE_INVOICES);
  return rows as Invoice[];
}