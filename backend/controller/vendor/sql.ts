export const GET_ALL_VENDORS = `SELECT * FROM vendors`;
export const GET_VENDOR_BY_ID = `SELECT * FROM vendors WHERE vendor_id = ?`;
export const CREATE_VENDOR = `
  INSERT INTO vendors (
    name_of_company, contact_person_1_name, contact_person_1_mobile, contact_person_1_email,
    contact_person_2_name, contact_person_2_mobile, contact_person_2_email,
    address1, address2, city, state, gst_no, whatsapp_number, email,
    supply_type, payment_type, approval_status, availability_status, rating,
    reason_for_rating, blacklist, reason_for_blacklisting, msme_no
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;
export const UPDATE_VENDOR = `
  UPDATE vendors 
  SET name_of_company = COALESCE(?, name_of_company),
      contact_person_1_name = COALESCE(?, contact_person_1_name), 
      contact_person_1_mobile = COALESCE(?, contact_person_1_mobile), 
      contact_person_1_email = COALESCE(?, contact_person_1_email),
      contact_person_2_name = COALESCE(?, contact_person_2_name), 
      contact_person_2_mobile = COALESCE(?, contact_person_2_mobile), 
      contact_person_2_email = COALESCE(?, contact_person_2_email),
      address1 = COALESCE(?, address1), 
      address2 = COALESCE(?, address2), 
      city = COALESCE(?, city), 
      state = COALESCE(?, state), 
      gst_no = COALESCE(?, gst_no), 
      whatsapp_number = COALESCE(?, whatsapp_number), 
      email = COALESCE(?, email), 
      supply_type = COALESCE(?, supply_type), 
      payment_type = COALESCE(?, payment_type), 
      approval_status = COALESCE(?, approval_status), 
      availability_status = COALESCE(?, availability_status), 
      rating = COALESCE(?, rating), 
      reason_for_rating = COALESCE(?, reason_for_rating), 
      blacklist = COALESCE(?, blacklist), 
      reason_for_blacklisting = COALESCE(?, reason_for_blacklisting), 
      msme_no = COALESCE(?, msme_no)
  WHERE vendor_id = ?
`;
export const GET_VENDOR_FOR_DELETE = `SELECT bank_details_id, name_of_company FROM vendors WHERE vendor_id = ?`;
export const DELETE_VENDOR_ITEMS = `DELETE FROM item WHERE vendor_id = ?`;
export const DELETE_VENDOR_QUOTATIONS = `DELETE FROM quotations WHERE vendor_id = ?`;
export const DELETE_VENDOR_LICENCES = `DELETE FROM license WHERE holder_name = ? AND holder_type = 'Vendor'`;
export const DELETE_VENDOR = `DELETE FROM vendors WHERE vendor_id = ?`;
export const DELETE_BANK_DETAILS = `DELETE FROM bank_details WHERE id = ?`;
export const APPROVE_VENDOR = `UPDATE vendors SET approval_status='Approved' WHERE vendor_id = ?`;

export const GET_VENDORS_BY_STATUS = `SELECT vendor_id, name_of_company, contact_person_1_name, contact_person_1_mobile, approval_status, blacklist FROM vendors WHERE approval_status = ?`;

// Contacts table for vendors (schema expected):
// CREATE TABLE vendor_contacts (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   vendor_id INT NOT NULL,
//   name VARCHAR(255),
//   email VARCHAR(255),
//   contact_number VARCHAR(50),
//   designation VARCHAR(255),
//   is_primary TINYINT(1) DEFAULT 0,
//   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//   FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id) ON DELETE CASCADE
// );
export const GET_VENDOR_CONTACTS = `SELECT id, name, email, contact_number, designation, is_primary FROM vendor_contacts WHERE vendor_id = ? ORDER BY is_primary DESC, id ASC`;
export const DELETE_VENDOR_CONTACTS = `DELETE FROM vendor_contacts WHERE vendor_id = ?`;
export const INSERT_VENDOR_CONTACT = `INSERT INTO vendor_contacts (vendor_id, name, email, contact_number, designation, is_primary) VALUES (?, ?, ?, ?, ?, ?)`;