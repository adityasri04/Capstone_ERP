export const CREATE_STANDARD_GOODS = `
  INSERT INTO standard_goods (
    item_code, item_name, item_category, item_group, hsn_sac_code, price, default_vendor, category
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`;

export const GET_STANDARD_GOODS = `SELECT * FROM standard_goods`;

export const GET_STANDARD_GOODS_BY_ID = `SELECT * FROM standard_goods WHERE id = ?`;

export const UPDATE_STANDARD_GOODS = `
  UPDATE standard_goods SET
    item_code = ?,
    item_name = ?,
    item_category = ?,
    item_group = ?,
    hsn_sac_code = ?,
    price = ?,
    default_vendor = ?,
    category = ?
  WHERE id = ?
`;

export const DELETE_STANDARD_GOODS = `DELETE FROM standard_goods WHERE id = ?`; 