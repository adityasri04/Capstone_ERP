// GRN Queries
export const GET_ALL_GRNS = `
  SELECT * FROM grn 
  ORDER BY id DESC
`;

export const GET_GRN_BY_ID = `
  SELECT * FROM grn 
  WHERE id = ?
`;

export const CREATE_GRN = `
  INSERT INTO grn (
    grn_no, grn_date, purchase_order_no, invoice_no, supplier_name,
    transporter_name, approve_grn, inventory_id, rejected_qty,
    recieved_qty, ordered_qty, po_item_id
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const UPDATE_GRN = `
  UPDATE grn 
  SET grn_no = ?, grn_date = ?, purchase_order_no = ?, invoice_no = ?,
      supplier_name = ?, transporter_name = ?, approve_grn = ?,
      inventory_id = ?, rejected_qty = ?, recieved_qty = ?,
      ordered_qty = ?, po_item_id = ?
  WHERE id = ?
`;

export const DELETE_GRN = `
  DELETE FROM grn 
  WHERE id = ?
`;

export const GET_GRN_BY_INVENTORY_ID = `
  SELECT * FROM grn 
  WHERE inventory_id = ?
`;

export const GET_GRNS_BY_PO = `
  SELECT * FROM grn 
  WHERE purchase_order_no = ?
  ORDER BY id DESC
`;
