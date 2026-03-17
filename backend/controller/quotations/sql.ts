// backend/controller/quotations/sql.ts

// --- Quotation Queries ---
export const GET_ALL_QUOTATIONS = `SELECT * FROM crm_quotations ORDER BY created_at DESC`;

export const GET_QUOTATION_BY_ID = `SELECT * FROM crm_quotations WHERE quotation_id = ?`;

// Update the CREATE_QUOTATION query to include total and gst fields
export const CREATE_QUOTATION = `
  INSERT INTO crm_quotations (
    enquiry_id, customer_name, dealer_name, end_customer_name, quotation_date, validity, status, 
    contact_number, address, email_id, reference, delivery_schedule, 
    payment_terms, transportation, warranty_period, total, gst
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;


export const UPDATE_QUOTATION_STATUS = `UPDATE crm_quotations SET status = ? WHERE quotation_id = ?`;

// --- Quotation Item Queries ---
export const ADD_QUOTATION_ITEM = `
  INSERT INTO crm_quotation_items (
    quotation_id, item_description, quantity, hsn_code, rate, total_amount
  ) VALUES (?, ?, ?, ?, ?, ?)
`;
export const GET_ITEM_DETAILS_BY_NAME = `
  SELECT item_name as item_description, hsn_code, price, mrp 
  FROM item_master 
  WHERE item_name = ?
`;

export const GET_QUOTATION_ITEMS_BY_ID = `SELECT * FROM crm_quotation_items WHERE quotation_id = ?`;

export const DELETE_QUOTATION_ITEM = `DELETE FROM crm_quotation_items WHERE item_id = ? AND quotation_id = ?`;

export const DELETE_QUOTATION = `DELETE FROM crm_quotations WHERE quotation_id = ?`;

// Update the UPDATE_QUOTATION query to include total and gst fields
export const UPDATE_QUOTATION = `
  UPDATE crm_quotations 
  SET 
    customer_name = ?, dealer_name = ?, end_customer_name = ?, quotation_date = ?, validity = ?, 
    contact_number = ?, address = ?, email_id = ?, reference = ?, 
    delivery_schedule = ?, payment_terms = ?, transportation = ?, warranty_period = ?, gst = ?
  WHERE quotation_id = ?
`;


export const GET_QUOTATION_ITEM_BY_ID = `
  SELECT * FROM crm_quotation_items 
  WHERE item_id = ? AND quotation_id = ?
`;

export const UPDATE_QUOTATION_ITEM = `
  UPDATE crm_quotation_items 
  SET 
    item_description = ?, 
    quantity = ?, 
    hsn_code = ?, 
    rate = ?, 
    total_amount = ?
  WHERE item_id = ? AND quotation_id = ?
`;


// Add new query to update quotation total after item changes
export const UPDATE_QUOTATION_TOTAL = `
  UPDATE crm_quotations
  SET total = (
    SELECT COALESCE(SUM(total_amount), 0)
    FROM crm_quotation_items
    WHERE quotation_id = ?
  )
  WHERE quotation_id = ?
`;

// Add new query to update GST rate
export const UPDATE_QUOTATION_GST = `
  UPDATE crm_quotations
  SET gst = ?
  WHERE quotation_id = ?
`;