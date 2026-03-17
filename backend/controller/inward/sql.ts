export const CREATE_INWARD_STOCK = `
  INSERT INTO inventory (
    item_code,
    name,
    purchase_rate,
    mrp,
    gst,
    discount,
    unit_of_measurement,
    inward_quantity,
    used_quantity,
    disposed_quantity,
    recovery_quantity,
    supplier_name,
    inward_date,
    inward_location,
    supplier_batch_no,
    self_batch_no,
    conversion,
    reason_to_dispose,
    note,
    customer_name,
    gross_amount,
    approve_grn,
    inventory_type_id,
    item_type_id
  ) VALUES (
    ?, ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
  )
`;

export const CREATE_ITEM_DETAIL = `
  INSERT INTO item_details (inward_id, item_name, material_code, ordered_qty, received_qty, accepted_qty, rejected_qty, rate, batch_no_supplier, batch_no_self)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const CREATE_INSPECTION_REPORT = `
  INSERT INTO inspection_report (inward_id, report)
  VALUES (?, ?)
`;

export const GET_ALL_INWARD_STOCK = `SELECT * FROM inventory`;
export const GET_RAW_MATERIAL_INWARD = `
  SELECT 
    i.id,
    i.item_code,
    i.name,
    i.purchase_rate,
    i.mrp,
    i.gst,
    i.discount,
    i.unit_of_measurement,
    i.inward_quantity,
    i.supplier_name,
    i.inward_date,
    i.inward_location,
    i.supplier_batch_no,
    i.self_batch_no,
    i.conversion,
    i.reason_to_dispose,
    i.note,
    i.customer_name,
    i.gross_amount,
    i.approve_grn,
    i.inventory_type_id,
    i.item_type_id,
    im.item_name as master_item_name,
    im.short_name,
    im.item_category,
    im.pack_size,
    im.minimum_alert_level,
    im.hsn_code,
    im.shelf_life,
    im.sub_assembly_type,
    im.bom_available,
    im.parent_product,
    im.stage_description,
    im.process_pending,
    im.in_stock_but_unused,
    im.batch_controlled,
    im.quality_check_required
  FROM inventory i
  LEFT JOIN item_master im ON i.item_code = im.item_code
  WHERE i.inventory_type_id = 4 AND i.item_type_id = 1
  ORDER BY i.inward_date DESC
`;
export const GET_RAW_MATERIAL_INWARD_BY_ID = `SELECT * FROM inventory WHERE id = ? AND inventory_type_id = 4 AND item_type_id = 1`;
export const GET_BATCH_NUMBERS_BY_ITEM_CODE = `SELECT DISTINCT self_batch_no FROM inventory WHERE item_code = ? AND self_batch_no IS NOT NULL AND self_batch_no != ''`;
export const GET_UNIQUE_RAW_MATERIALS_FROM_INVENTORY = `SELECT DISTINCT item_code, name, unit_of_measurement FROM inventory WHERE item_code IS NOT NULL AND item_code != ''`;