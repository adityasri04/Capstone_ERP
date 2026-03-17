export const CREATE_RAW_MATERIAL = `
  INSERT INTO item_master (
    item_type, item_group, item_code, item_name, short_name, item_category, purchase_rate, mrp, gst, discount, price, unit_of_measurement, pack_size, minimum_alert_level, conversion, hsn_code, default_vendor, shelf_life, sub_assembly_type, bom_available, parent_product, stage_description, process_pending, in_stock_but_unused, batch_controlled, quality_check_required
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const GET_RAW_MATERIALS = `SELECT * FROM item_master WHERE item_type = 1`;

export const GET_RAW_MATERIAL_BY_ID = `SELECT * FROM item_master WHERE item_id = ? AND item_type = 1`;

export const UPDATE_RAW_MATERIAL = `
  UPDATE item_master SET
    item_type = ?,
    item_group = ?,
    item_code = ?,
    item_name = ?,
    short_name = ?,
    item_category = ?,
    purchase_rate = ?,
    mrp = ?,
    gst = ?,
    discount = ?,
    price = ?,
    unit_of_measurement = ?,
    pack_size = ?,
    minimum_alert_level = ?,
    conversion = ?,
    hsn_code = ?,
    default_vendor = ?,
    shelf_life = ?,
    sub_assembly_type = ?,
    bom_available = ?,
    parent_product = ?,
    stage_description = ?,
    process_pending = ?,
    in_stock_but_unused = ?,
    batch_controlled = ?,
    quality_check_required = ?
  WHERE item_id = ? AND item_type = 1
`;

export const DELETE_RAW_MATERIAL = `DELETE FROM item_master WHERE item_id = ? AND item_type = 1`;

export const CREATE_USED_ENTRY = `
  INSERT INTO used (
    item_code, name, purchase_rate, mrp, gst, discount, unit_of_measurement, quantity, supplier_name, inward_date, inward_location, supplier_batch_no, self_batch_no, conversion, inventory_type_id
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const GET_USED_ENTRIES = `SELECT * FROM used WHERE inventory_type_id = 1`; 