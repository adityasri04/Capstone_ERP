import db from "../../utils/db";
import * as sql from "./sql";
import { Customer } from "../../types/customer";

export async function getAllCustomersService() {
  const [rows] = await db.query(sql.GET_ALL_CUSTOMERS);
  return rows;
}

export async function getCustomerByIdService(id: number) {
  const [rows] = await db.query(sql.GET_CUSTOMER_BY_ID, [id]);
  const result = rows as any[];
  const customer = result[0] || null;
  if (!customer) return null;

  // Load contacts (if contacts table exists) and fall back to legacy fields
  let contacts: any[] = [];
  try {
    const [contactRows] = await db.query(sql.GET_CUSTOMER_CONTACTS, [id]);
    contacts = contactRows as any[];
  } catch (e) {
    contacts = [];
  }

  // If no contacts from table, create from legacy contact_number/email fields
  if (!contacts || contacts.length === 0) {
    if (customer.contact_number || customer.email) {
      contacts = [{
        name: customer.name || "",
        email: customer.email || "",
        contact_number: customer.contact_number || "",
        designation: "",
        is_primary: 1,
      }];
    }
  }

  (customer as any).contacts = contacts;

  return customer;
}

export async function createCustomerService(data: Customer) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [result] = await connection.query(sql.CREATE_CUSTOMER, [
    data.customer_code || null,
    data.name,
    data.address || null,
    data.city || null,
    data.state || null,
    data.pin_code || null,
    data.gst_no || null,
    data.contact_number || null,
    data.whatsapp_number || null,
    data.email || null,
    data.pan_no || null,
    data.customer_type || 'customer',
  ]);

    const customerId = (result as any).insertId;

    if (Array.isArray((data as any).contacts) && (data as any).contacts.length > 0) {
      for (const [idx, c] of (data as any).contacts.entries()) {
        await connection.query(sql.INSERT_CUSTOMER_CONTACT, [
          customerId,
          c.name || c.contact_name || null,
          c.email || null,
          c.contact_number || c.contact_no || null,
          c.designation || null,
          c.is_primary ? 1 : idx === 0 ? 1 : 0,
        ]);
      }
    }

    await connection.commit();
  return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateCustomerService(id: number, data: Customer) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [result] = await connection.query(sql.UPDATE_CUSTOMER, [
    data.customer_code || null,
    data.name,
    data.address || null,
    data.city || null,
    data.state || null,
    data.pin_code || null,
    data.gst_no || null,
    data.contact_number || null,
    data.whatsapp_number || null,
    data.email || null,
    data.pan_no || null,
    data.customer_type || 'customer',
    id,
  ]);

    if (Array.isArray((data as any).contacts)) {
      await connection.query(sql.DELETE_CUSTOMER_CONTACTS, [id]);
      for (const [idx, c] of (data as any).contacts.entries()) {
        await connection.query(sql.INSERT_CUSTOMER_CONTACT, [
          id,
          c.name || c.contact_name || null,
          c.email || null,
          c.contact_number || c.contact_no || null,
          c.designation || null,
          c.is_primary ? 1 : idx === 0 ? 1 : 0,
        ]);
      }
    }

    await connection.commit();
  return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deleteCustomerService(id: number) {
  const [result] = await db.query(sql.DELETE_CUSTOMER, [id]);
  return result;
}

export async function searchCustomersByNameService(name: string) {
  const searchTerm = `%${name}%`; // Add wildcards for partial matching
  const [rows] = await db.query(sql.SEARCH_CUSTOMERS_BY_NAME, [searchTerm]);
  return rows;
}

export async function getAllDealersService() {
  const [rows] = await db.query(sql.GET_ALL_DEALERS);
  return rows;
}

export async function updateCustomerSummaryService() {
  const [result] = await db.query(sql.UPDATE_CUSTOMER_SUMMARY);
  return result;
}

// End Customer Services
export async function createEndCustomerService(dealerName: string, endCustomerName: string) {
  // Check if end customer already exists for this dealer
  const [existing]: any = await db.query(sql.CHECK_END_CUSTOMER_EXISTS, [dealerName, endCustomerName]);
  if (existing && existing.length > 0) {
    throw new Error("End customer already exists for this dealer");
  }
  
  const [result] = await db.query(sql.CREATE_END_CUSTOMER, [dealerName, endCustomerName]);
  return result;
}

export async function getEndCustomersByDealerService(dealerName: string) {
  const [rows] = await db.query(sql.GET_END_CUSTOMERS_BY_DEALER, [dealerName]);
  return rows;
}

export async function getEndCustomersByCustomerNameService(customerName: string) {
  const [rows] = await db.query(sql.GET_END_CUSTOMERS_BY_CUSTOMER_NAME, [customerName, customerName, customerName]);
  return rows;
}

export async function getAllEndCustomersService() {
  const [rows] = await db.query(sql.GET_ALL_END_CUSTOMERS);
  return rows;
}

export async function deleteEndCustomerService(id: number) {
  const [result] = await db.query(sql.DELETE_END_CUSTOMER, [id]);
  return result;
}

// Get dealer analytics with end customer split
export async function getDealerAnalyticsService(customerId: number) {
  const [rows] = await db.query(sql.GET_DEALER_ANALYTICS, [customerId]);
  const dealerAnalytics = (rows as any[])[0] || null;
  
  if (!dealerAnalytics) {
    return null;
  }
  
  // Get customer name to fetch end customer analytics
  const customer = await getCustomerByIdService(customerId);
  if (!customer || customer.customer_type?.toLowerCase() !== 'dealer') {
    return dealerAnalytics;
  }
  
  // Get end customer wise analytics (pass customer name twice for the OR condition)
  const [endCustomerRows] = await db.query(sql.GET_END_CUSTOMER_ANALYTICS, [customer.name, customer.name]);
  const endCustomerAnalytics = endCustomerRows as any[];
  
  return {
    ...dealerAnalytics,
    end_customer_analytics: endCustomerAnalytics
  };
}