// Get all sales orders that have items with completed quality checks
export const GET_SALES_ORDERS_WITH_QUALITY_ITEMS = `
  SELECT DISTINCT
    sco.sales_closed_order_id,
    sco.customer_name,
    sco.date AS so_date,
    COUNT(DISTINCT bp.bom_product_id) as total_items,
    COUNT(DISTINCT q.id) as quality_checked_items
  FROM 
    sales_closed_order sco
  JOIN 
    bom b ON b.sales_order_id = sco.sales_closed_order_id
  JOIN 
    bom_products bp ON bp.bom_id = b.bom_id
  JOIN 
    quality q ON q.item_master_id = bp.product_item_id
  GROUP BY 
    sco.sales_closed_order_id, sco.customer_name, sco.date
  HAVING 
    quality_checked_items > 0
  ORDER BY 
    sco.date DESC`;

// Get all items for a sales order that have quality checks
export const GET_INSTALLATION_ITEMS_BY_SALES_ORDER = `
  SELECT 
    COALESCE(i.id, 0) AS installation_id,
    q.item_master_id,
    q.item_type,
    q.item_name,
    q.item_code,
    q.hsn_code,
    q.model_no,
    q.specification,
    COALESCE(i.installation_status, 'ready to dispatch') as installation_status,
    sol.quantity,
    sol.id AS sales_order_item_id,
    bp.bom_product_id
  FROM 
    sales_closed_order sco
  JOIN 
    bom b ON b.sales_order_id = sco.sales_closed_order_id
  JOIN 
    bom_products bp ON bp.bom_id = b.bom_id
  JOIN 
    sc_orders_list sol ON sol.id = bp.sales_order_item_id
  JOIN 
    quality q ON q.item_master_id = bp.product_item_id
  LEFT JOIN 
    installations i ON i.item_master_id = q.item_master_id
  WHERE 
    sco.sales_closed_order_id = ?
  ORDER BY sol.sr_no`;

// Sync quality items to installations table (INSERT IGNORE)
export const SYNC_QUALITY_TO_INSTALLATIONS = `
  INSERT INTO installations (
    item_master_id, 
    item_type, 
    item_name, 
    item_code, 
    hsn_code, 
    model_no, 
    specification,
    installation_status
  )
  SELECT DISTINCT
    q.item_master_id,
    q.item_type,
    q.item_name,
    q.item_code,
    q.hsn_code,
    q.model_no,
    q.specification,
    'ready to dispatch'
  FROM quality q
  WHERE NOT EXISTS (
    SELECT 1 FROM installations i 
    WHERE i.item_master_id = q.item_master_id
  )`;

// Check if installation entry exists for an item
export const CHECK_INSTALLATION_EXISTS = `
  SELECT id FROM installations WHERE item_master_id = ?`;

// Insert new installation entry by copying from quality
export const INSERT_INSTALLATION = `
  INSERT INTO installations (
    item_master_id, 
    item_type, 
    item_name, 
    item_code, 
    hsn_code, 
    model_no, 
    specification
  )
  SELECT 
    item_master_id,
    item_type,
    item_name,
    item_code,
    hsn_code,
    model_no,
    specification
  FROM quality 
  WHERE item_master_id = ?`;

// Get installation steps for an item
export const GET_INSTALLATION_STEPS = `
  SELECT 
    id,
    parameter,
    chk_box
  FROM 
    installation_steps 
  WHERE 
    installation_id = ?
  ORDER BY 
    id ASC`;

// Insert new installation step
export const INSERT_INSTALLATION_STEP = `
  INSERT INTO installation_steps (
    installation_id,
    parameter,
    chk_box
  ) VALUES (?, ?, ?)`;

// Update installation step checkbox
export const UPDATE_INSTALLATION_STEP_STATUS = `
  UPDATE installation_steps 
  SET chk_box = ?, updated_at = CURRENT_TIMESTAMP 
  WHERE id = ?`;

// Update installation status
export const UPDATE_INSTALLATION_STATUS = `
  UPDATE installations 
  SET 
    installation_status = ?,
    updated_at = CURRENT_TIMESTAMP 
  WHERE id = ?`;

// Get single installation by ID
export const GET_INSTALLATION_BY_ID = `
  SELECT 
    i.*,
    GROUP_CONCAT(
      JSON_OBJECT(
        'id', s.id,
        'parameter', s.parameter,
        'chk_box', s.chk_box
      )
    ) as steps
  FROM 
    installations i
  LEFT JOIN 
    installation_steps s ON s.installation_id = i.id
  WHERE 
    i.id = ?
  GROUP BY 
    i.id`;

// Delete installation step
export const DELETE_INSTALLATION_STEP = `
  DELETE FROM installation_steps 
  WHERE id = ? AND installation_id = ?`;