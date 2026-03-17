// backend/controller/crm_enquiries/sql.ts

// --- Enquiry Queries ---
export const GET_ALL_ENQUIRIES = `SELECT * FROM crm_enquiries ORDER BY created_at DESC`;

export const GET_ENQUIRY_BY_ID = `SELECT * FROM crm_enquiries WHERE enquiry_id = ?`;

export const CREATE_ENQUIRY = `
  INSERT INTO crm_enquiries (customer_name, dealer_name, end_customer_name, company_name, contact_number, email_id, address, enquiry_status) 
  VALUES (?, ?, ?, ?, ?, ?, ?, 'new')
`;

export const UPDATE_ENQUIRY_STATUS = `UPDATE crm_enquiries SET enquiry_status = ? WHERE enquiry_id = ?`;


// --- Enquiry Item Queries ---
export const ADD_ENQUIRY_ITEM = `
  INSERT INTO crm_enquiry_items (enquiry_id, item_description, quantity, hsn_code, model_no, specification) 
  VALUES (?, ?, ?, ?, ?, ?)
`;

export const GET_ENQUIRY_ITEMS_BY_ENQUIRY_ID = `SELECT * FROM crm_enquiry_items WHERE enquiry_id = ?`;


// --- Helper Queries ---
// Gets customer details to pre-populate the enquiry form
export const GET_CUSTOMER_DETAILS_BY_NAME = `
  SELECT customer_name, address, contact_no, email_id 
  FROM customers 
  WHERE customer_name = ?
`;

// Searches for items in a generic item_master table for the search bar.
// Note: You might need to adjust the table and column names (e.g., item_name, hsn) 
// to match your actual item master table schema.
export const SEARCH_ITEMS = `
  SELECT item_name as item_description, hsn_code, model_no, specification 
  FROM item_master 
  WHERE item_name LIKE ?
`;

// Fetches full details for a single item from the item_master table after selection.
export const GET_ITEM_DETAILS_BY_NAME = `
  SELECT item_name as item_description, hsn_code, model_no, specification 
  FROM item_master 
  WHERE item_name = ?
`;

export const DELETE_ENQUIRY_ITEM = `DELETE FROM crm_enquiry_items WHERE item_id = ? AND enquiry_id = ?`;

export const UPDATE_ENQUIRY = `
  UPDATE crm_enquiries 
  SET customer_name = ?, dealer_name = ?, end_customer_name = ?, company_name = ?, contact_number = ?, email_id = ?, address = ?
  WHERE enquiry_id = ?
`;

export const GET_CLOSED_ENQUIRIES = `SELECT enquiry_id, customer_name FROM crm_enquiries WHERE enquiry_status = 'closed'`;

export const DELETE_ENQUIRY = `DELETE FROM crm_enquiries WHERE enquiry_id = ?`;

export const GET_ENQUIRY_ITEM_BY_ID = `
  SELECT * FROM crm_enquiry_items 
  WHERE item_id = ? AND enquiry_id = ?
`;

export const UPDATE_ENQUIRY_ITEM = `
  UPDATE crm_enquiry_items 
  SET 
    item_description = ?, 
    quantity = ?, 
    hsn_code = ?, 
    model_no = ?, 
    specification = ?
  WHERE item_id = ? AND enquiry_id = ?
`;
