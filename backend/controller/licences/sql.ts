// FILE: backend/controller/licences/sql.ts

export const GET_VENDOR_NAME_BY_ID = `SELECT name_of_company as name FROM vendors WHERE vendor_id = ?`;

export const GET_CONTRACTOR_NAME_BY_ID = `SELECT contractor_name as name FROM contractors WHERE contractor_id = ?`;

export const CREATE_LICENCE = `
  INSERT INTO license (
    certificate_name, certificate_number, holder_type, holder_name
  ) VALUES (?, ?, ?, ?)
`;

export const GET_LICENCES_BY_HOLDER = `
  SELECT * FROM license WHERE holder_name = ? AND holder_type = ?
`;
