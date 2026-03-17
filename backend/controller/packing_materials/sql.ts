export const CREATE_PACKING_MATERIAL = `
  INSERT INTO item_master (
    item_type, item_group, item_code, item_name, short_name, item_category, purchase_rate, mrp, gst, discount, price, unit_of_measurement, pack_size, minimum_alert_level, conversion, hsn_code, default_vendor, shelf_life, sub_assembly_type, bom_available, parent_product, stage_description, process_pending, in_stock_but_unused, batch_controlled, quality_check_required
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const GET_PACKING_MATERIALS = `SELECT * FROM item_master WHERE item_type = 7`;

export const GET_PACKING_MATERIAL_BY_ID = `SELECT * FROM item_master WHERE item_id = ? AND item_type = 7`;

export const UPDATE_PACKING_MATERIAL = `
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
  WHERE item_id = ? AND item_type = 7
`;

export const DELETE_PACKING_MATERIAL = `DELETE FROM item_master WHERE item_id = ? AND item_type = 7`; 