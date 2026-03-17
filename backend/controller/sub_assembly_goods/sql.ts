export const CREATE_SUB_ASSEMBLY_GOODS = `
  INSERT INTO item_master (
    item_type, item_code, item_name, sub_assembly_type, unit_of_measurement, bom_available, parent_product, item_category, hsn_code
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const GET_SUB_ASSEMBLY_GOODS = `SELECT * FROM item_master WHERE item_type = 4`;

export const GET_SUB_ASSEMBLY_GOODS_BY_ID = `SELECT * FROM item_master WHERE item_type = 4 AND item_id = ?`;

export const UPDATE_SUB_ASSEMBLY_GOODS = `
  UPDATE item_master SET
    item_code = ?,
    item_name = ?,
    sub_assembly_type = ?,
    unit_of_measurement = ?,
    bom_available = ?,
    parent_product = ?,
    item_category = ?,
    hsn_code = ?
  WHERE item_type = 4 AND item_id = ?
`;

export const DELETE_SUB_ASSEMBLY_GOODS = `DELETE FROM item_master WHERE item_type = 4 AND item_id = ?`;

export const CREATE_SUB_ASSEMBLY_GOODS_INWARD = `
  INSERT INTO inward_stock (
    item_code, name, purchase_rate, mrp, gst, discount, unit_of_measurement, quantity, supplier_name, inward_date, inward_location, supplier_batch_no, self_batch_no, conversion, inventory_type_id
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const GET_SUB_ASSEMBLY_GOODS_INWARD = `
  SELECT * FROM inward_stock WHERE inventory_type_id = 4
`; 