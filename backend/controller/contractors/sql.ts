export const GET_ALL_CONTRACTORS = `SELECT * FROM contractors`;

export const GET_CONTRACTORS_BY_STATUS = `SELECT * FROM contractors WHERE approve_contractor = ?`;

export const GET_CONTRACTOR_BY_ID = `
  SELECT c.*, bd.bank_name, bd.bank_account_number, bd.ifsc_swift_code 
  FROM contractors c
  LEFT JOIN bank_details bd ON c.bank_details_id = bd.id
  WHERE c.contractor_id = ?
`;

export const CREATE_CONTRACTOR = `
  INSERT INTO contractors (
    contractor_name, type_of_contractor, contact_person, contact_no, email_id, 
    address, contract_number, contract_start_date, contract_end_date, work, 
    payment_terms, rate, bank_details_id, approve_contractor
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const APPROVE_CONTRACTOR = `UPDATE contractors SET approve_contractor = 'Yes' WHERE contractor_id = ?`;

export const DELETE_CONTRACTOR_HISTORY_BY_ID = `DELETE FROM contractor_history WHERE contractor_id = ?`;
export const DELETE_LICENSES_BY_CONTRACTOR_NAME = `DELETE FROM license WHERE holder_type = 'Contractor' AND holder_name = ?`;
export const DELETE_CONTRACTOR = `DELETE FROM contractors WHERE contractor_id = ?`;
export const DELETE_BANK_DETAILS_BY_ID = `DELETE FROM bank_details WHERE id = ?`;

// --- History SQL queries are now in this file ---
export const GET_HISTORY_BY_CONTRACTOR_ID = `
  SELECT * FROM contractor_history WHERE contractor_id = ?
`;

export const ADD_HISTORY_RECORD = `
  INSERT INTO contractor_history (
    contractor_id, work, uom, rate_of_work, total_price, 
    contract_start_date, contract_end_date, status
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`;

export const UPDATE_CONTRACTOR = `
  UPDATE contractors SET
    contractor_name = ?, type_of_contractor = ?, contact_person = ?, contact_no = ?, 
    email_id = ?, address = ?, contract_number = ?, contract_start_date = ?, 
    contract_end_date = ?, work = ?, payment_terms = ?, rate = ?
  WHERE contractor_id = ?
`;