// Update CREATE_INVOICE_ITEM query to remove GST fields
export const CREATE_INVOICE_ITEM = `
  INSERT INTO invoice_items (
    invoice_id, item_name, hsn_code, quantity, unit, rate
  ) VALUES (?, ?, ?, ?, ?, ?)
`;

// Update GET_INVOICE_ITEMS query to match the new schema
export const GET_INVOICE_ITEMS = `
  SELECT 
    id, invoice_id, item_name, hsn_code, quantity, unit, rate, amount
  FROM invoice_items
  ORDER BY id DESC
`;

// Update GET_INVOICE_ITEM_BY_ID query
export const GET_INVOICE_ITEM_BY_ID = `
  SELECT 
    id, invoice_id, item_name, hsn_code, quantity, unit, rate, amount
  FROM invoice_items 
  WHERE id = ?
`;

// Update UPDATE_INVOICE_ITEM query
export const UPDATE_INVOICE_ITEM = `
  UPDATE invoice_items SET
    item_name = ?, hsn_code = ?, quantity = ?, unit = ?, rate = ?
  WHERE id = ?
`;

export const DELETE_INVOICE_ITEM = `
  DELETE FROM invoice_items WHERE id = ?
`;
