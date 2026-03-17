export const CREATE_INTERNAL_CONSUMABLES = `
  INSERT INTO internal_consumables (
    item_code, item_name, item_category, item_group, hsn_sac_code, price, default_vendor, shelf_life
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`;

export const GET_INTERNAL_CONSUMABLES = `SELECT * FROM internal_consumables`;

export const GET_INTERNAL_CONSUMABLES_BY_ID = `SELECT * FROM internal_consumables WHERE id = ?`;

export const UPDATE_INTERNAL_CONSUMABLES = `
  UPDATE internal_consumables SET
    item_code = ?,
    item_name = ?,
    item_category = ?,
    item_group = ?,
    hsn_sac_code = ?,
    price = ?,
    default_vendor = ?,
    shelf_life = ?
  WHERE id = ?
`;

export const DELETE_INTERNAL_CONSUMABLES = `DELETE FROM internal_consumables WHERE id = ?`; 