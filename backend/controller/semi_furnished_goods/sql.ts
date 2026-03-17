export const CREATE_SEMI_FURNISHED_GOODS = `
  INSERT INTO item_master (
    item_type,
    item_code,
    item_name,
    unit_of_measurement,
    stage_description,
    process_pending,
    batch_controlled,
    quality_check_required,
    item_category,
    hsn_code,
    in_stock_but_unused
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const GET_SEMI_FURNISHED_GOODS = `
  SELECT 
    item_id AS id,
    item_code,
    item_name,
    stage_description AS stage_of_completion,
    unit_of_measurement AS uom,
    process_pending,
    batch_controlled,
    quality_check_required,
    item_category AS category,
    hsn_code,
    in_stock_but_unused AS is_stock_item
  FROM item_master
  WHERE item_type = 6
  ORDER BY item_id DESC
`;

export const GET_SEMI_FURNISHED_GOODS_BY_ID = `
  SELECT 
    item_id AS id,
    item_code,
    item_name,
    stage_description AS stage_of_completion,
    unit_of_measurement AS uom,
    process_pending,
    batch_controlled,
    quality_check_required,
    item_category AS category,
    hsn_code,
    in_stock_but_unused AS is_stock_item
  FROM item_master
  WHERE item_id = ? AND item_type = 6
`;

export const UPDATE_SEMI_FURNISHED_GOODS = `
  UPDATE item_master SET
    item_code = ?,
    item_name = ?,
    stage_description = ?,
    unit_of_measurement = ?,
    process_pending = ?,
    batch_controlled = ?,
    quality_check_required = ?,
    item_category = ?,
    hsn_code = ?,
    in_stock_but_unused = ?
  WHERE item_id = ? AND item_type = 6
`;

export const DELETE_SEMI_FURNISHED_GOODS = `DELETE FROM item_master WHERE item_id = ? AND item_type = 6`;

export const CREATE_USED_ENTRY = `
  INSERT INTO used (
    item_code, name, purchase_rate, mrp, gst, discount, unit_of_measurement, quantity, supplier_name, inward_date, inward_location, supplier_batch_no, self_batch_no, conversion, inventory_type_id
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const GET_USED_ENTRIES = `SELECT * FROM used WHERE inventory_type_id = 2`; 