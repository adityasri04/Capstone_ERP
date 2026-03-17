export const GET_ITEM_DETAILS_FROM_MASTER = `
  SELECT item_name, purchase_rate, item_category, unit_of_measurement 
  FROM item_master 
  WHERE item_code = ?
`;

// Creates a new item record linked to a vendor
export const CREATE_ITEM_FOR_VENDOR = `
  INSERT INTO item (
    item_code, name, rate, item_category, moq, uom, item_quality, date_of_purchase, vendor_id
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

// Gets all items associated with a specific vendor
export const GET_ITEMS_BY_VENDOR_ID = `
  SELECT * FROM item WHERE vendor_id = ?
`;
