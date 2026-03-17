export const GET_ALL_QUALITY = `
  SELECT q.*, i.item_type, i.item_name, i.item_code, i.hsn_code, i.model_no, i.specification 
  FROM quality q 
  JOIN item_master i ON q.item_master_id = i.item_id
  ORDER BY q.updated_at DESC`;

export const GET_QUALITY_BY_ID = `
  SELECT q.*, i.item_type, i.item_name, i.item_code, i.hsn_code, i.model_no, i.specification 
  FROM quality q 
  JOIN item_master i ON q.item_master_id = i.item_id
  WHERE q.id = ?`;

export const GET_QUALITY_PARAMETERS = `
  SELECT * FROM quality_parameters WHERE quality_id = ? ORDER BY id`;

export const INSERT_QUALITY = `
  INSERT INTO quality (item_master_id, item_type, item_name, item_code, hsn_code, model_no, specification) 
  SELECT item_id, item_type, item_name, item_code, hsn_code, model_no, specification 
  FROM item_master WHERE item_id = ?`;

export const INSERT_QUALITY_PARAMETER = `
  INSERT INTO quality_parameters (quality_id, parameter, value) 
  VALUES (?, ?, ?)`;

export const UPDATE_QUALITY_PARAMETER = `
  UPDATE quality_parameters SET parameter = ?, value = ? WHERE id = ?`;

export const DELETE_QUALITY_PARAMETER = `
  DELETE FROM quality_parameters WHERE id = ? AND quality_id = ?`;

export const DELETE_QUALITY = `
  DELETE FROM quality WHERE id = ?`;

export const CHECK_QUALITY_EXISTS = `
  SELECT id FROM quality WHERE item_master_id = ?`;

export const GET_ITEM_MASTER_BY_SEARCH = `
  SELECT item_id, item_name, item_code, hsn_code, model_no, specification 
  FROM item_master 
  WHERE item_name LIKE ? OR item_code LIKE ? 
  LIMIT 50`;

// For quality reports
export const GET_SALES_ORDERS_WITH_COMPLETED_ITEMS = `
  SELECT 
    b.sales_order_id,
    sco.customer_name,
    sco.date AS so_date,
    COUNT(DISTINCT bp.bom_product_id) AS completed_items_count
  FROM 
    production_plan pp
  JOIN 
    bom_products bp ON pp.bom_product_id = bp.bom_product_id
  JOIN 
    bom b ON bp.bom_id = b.bom_id
  JOIN 
    sales_closed_order sco ON b.sales_order_id = sco.sales_closed_order_id
  WHERE 
    pp.production_completed = 'Yes'
  GROUP BY 
    b.sales_order_id, sco.customer_name, sco.date
  ORDER BY 
    sco.date DESC`;

// Replace the existing GET_COMPLETED_ITEMS_BY_SALES_ORDER with this:
export const GET_COMPLETED_ITEMS_BY_SALES_ORDER = `
  SELECT 
    bp.bom_product_id,
    bp.product_item_id,
    im.item_name,
    im.item_code,
    q.id AS quality_id,
    COALESCE(pp.production_completed, 'No') as production_completed
  FROM 
    bom b
  JOIN 
    bom_products bp ON b.bom_id = bp.bom_id
  JOIN 
    item_master im ON bp.product_item_id = im.item_id
  LEFT JOIN 
    production_plan pp ON bp.bom_product_id = pp.bom_product_id
  LEFT JOIN 
    quality q ON im.item_id = q.item_master_id
  WHERE 
    b.sales_order_id = ? 
    AND (pp.production_completed = 'Yes' OR pp.plan_id IS NOT NULL)`;

export const UPDATE_QUALITY_PARAMETER_REPORT = `
  UPDATE quality_parameters SET parameter = ?, value = ?, actual_value = ?, chk_box = ? WHERE id = ?`;

export const CHECK_ITEM_HAS_QUALITY_CHECK = `
  SELECT 
    CASE WHEN q.id IS NOT NULL THEN TRUE ELSE FALSE END AS has_quality_check
  FROM 
    item_master im
  LEFT JOIN 
    quality q ON im.item_id = q.item_master_id
  WHERE 
    im.item_id = ?`;