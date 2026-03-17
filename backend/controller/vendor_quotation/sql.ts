
export const GET_QUOTATIONS_BY_VENDOR_ID = `
  SELECT * FROM quotations WHERE vendor_id = ?
`;

export const CREATE_QUOTATION_FOR_VENDOR = `
  INSERT INTO quotations (
    quotation_no, issue_date, validity, vendor_id, address, 
    city, pin, item_name, quantity
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const UPDATE_QUOTATION = `
  UPDATE quotations SET
    quotation_no = ?, issue_date = ?, validity = ?, address = ?, 
    city = ?, pin = ?, item_name = ?, quantity = ?
  WHERE quotation_id = ? AND vendor_id = ?
`;