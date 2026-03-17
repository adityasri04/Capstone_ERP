export const CREATE_GRN = `
  INSERT INTO grn (
    grn_no, grn_date, purchase_order_no, supplier_name, transporter_name, approve_grn, inventory_id
  ) VALUES (?, ?, ?, ?, ?, ?, ?)
`;

export const GET_GRN_BY_ID = `
  SELECT * FROM grn WHERE id = ?
`;

export const UPDATE_GRN = `
  UPDATE grn 
  SET grn_no = ?, grn_date = ?, purchase_order_no = ?, supplier_name = ?, transporter_name = ?, approve_grn = ?, inventory_id = ?
  WHERE id = ?
`;

export const GET_ALL_GRNS = `
  SELECT * FROM grn ORDER BY grn_date DESC
`;

export const UPDATE_PO_STATUS = `UPDATE purchase_orders SET status = ? WHERE po_id = ?`;