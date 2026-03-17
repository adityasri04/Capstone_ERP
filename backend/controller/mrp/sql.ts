export const GET_ALL_BOMS_FOR_MRP = `
  SELECT b.*, 
         sco.customer_name, 
         sco.date as order_date,
         COUNT(bp.bom_product_id) AS products_count,
         SUM(CASE WHEN bpi.allocated_status = 'Allocated' THEN 1 ELSE 0 END) AS allocated_items,
         SUM(CASE WHEN bpi.allocated_status = 'Pending' THEN 1 ELSE 0 END) AS pending_items,
         SUM(CASE WHEN bpi.allocated_status = 'Partially Allocated' THEN 1 ELSE 0 END) AS partially_allocated_items,
         COUNT(DISTINCT bpi.id) AS total_items
  FROM bom b
  JOIN sales_closed_order sco ON b.sales_order_id = sco.sales_closed_order_id
  LEFT JOIN bom_products bp ON b.bom_id = bp.bom_id
  LEFT JOIN bom_product_items bpi ON bp.product_item_id = bpi.item_master_id
  GROUP BY b.bom_id
  ORDER BY b.so_date DESC
`;

export const GET_BOM_PRODUCTS_FOR_MRP = `
  SELECT 
    bp.bom_product_id, 
    bp.product_item_id,
    bp.quantity as product_quantity,
    bp.bom_id,
    sol.product_name,
    sol.product_name as product_description,
    im.item_name,
    im.item_code,
    (SELECT COUNT(*) FROM bom_product_items WHERE item_master_id = bp.product_item_id) AS components_count,
    (SELECT COUNT(*) FROM bom_product_items WHERE item_master_id = bp.product_item_id AND allocated_status = 'Allocated') AS allocated_components,
    (SELECT COUNT(*) FROM bom_product_items WHERE item_master_id = bp.product_item_id AND allocated_status = 'Partially Allocated') AS partially_allocated_components,
    (SELECT COUNT(*) FROM bom_product_items WHERE item_master_id = bp.product_item_id AND allocated_status = 'Pending') AS pending_components
  FROM bom_products bp
  JOIN sc_orders_list sol ON bp.sales_order_item_id = sol.id
  LEFT JOIN item_master im ON bp.product_item_id = im.item_id
  WHERE bp.bom_id = ?
  ORDER BY bp.product_item_id
`;

export const GET_PRODUCT_COMPONENTS_WITH_AVAILABILITY = `
  SELECT 
    bpi.id,
    CASE 
      WHEN bpi.name = 'Auto-Created Component' THEN im.item_name
      ELSE bpi.name 
    END as name,
    bpi.quantitly_in_product as required_quantity,
    bpi.item_master_id,
    bpi.rm_pm_item_id,
    bpi.allocated_status,
    im.item_name,
    im.item_code,
    im.unit_of_measurement,
    COALESCE((
      SELECT SUM(CAST(inv.gross_quantity AS SIGNED)) 
      FROM inventory inv 
      WHERE (inv.name = im.item_name OR inv.item_code = im.item_code)
      AND inv.approve_grn = 'yes'
    ), 0) as available_quantity,
    COALESCE((
      SELECT SUM(CAST(bpib.allocated_qty AS SIGNED)) 
      FROM bom_product_item_batches bpib 
      WHERE bpib.bom_product_item_id = bpi.id
    ), 0) as allocated_quantity
  FROM bom_product_items bpi
  LEFT JOIN item_master im ON bpi.rm_pm_item_id = im.item_id
  WHERE bpi.item_master_id = ?
  ORDER BY bpi.name
`;

export const GET_COMPONENT_BATCHES = `
  SELECT DISTINCT
    inv.id as inventory_id,
    inv.self_batch_no,
    inv.inward_date,
    inv.supplier_name,
    inv.supplier_batch_no,
    CAST(inv.inward_quantity AS SIGNED) as inward_quantity,
    CAST(inv.used_quantity AS SIGNED) as used_quantity,
    CAST(inv.disposed_quantity AS SIGNED) as disposed_quantity,
    CAST(inv.recovery_quantity AS SIGNED) as recovery_quantity,
    CAST(inv.gross_quantity AS SIGNED) as gross_quantity,
    COALESCE((
      SELECT SUM(CAST(bpib2.allocated_qty AS SIGNED))
      FROM bom_product_item_batches bpib2
      WHERE bpib2.inventory_id = inv.id
    ), 0) as already_allocated_qty,
    GREATEST(0, CAST(inv.gross_quantity AS SIGNED) - COALESCE((
      SELECT SUM(CAST(bpib2.allocated_qty AS SIGNED))
      FROM bom_product_item_batches bpib2
      WHERE bpib2.inventory_id = inv.id
    ), 0)) as available_for_allocation
  FROM inventory inv
  LEFT JOIN item_master im ON im.item_name = inv.name OR im.item_code = inv.item_code
  WHERE (inv.name = ? OR inv.item_code = ?)
  AND CAST(inv.gross_quantity AS SIGNED) > 0
  AND inv.approve_grn = 'yes'
  ORDER BY inv.inward_date ASC, inv.self_batch_no ASC
`;

export const GET_TOTAL_AVAILABLE_QUANTITY = `
  SELECT 
    COALESCE(SUM(CAST(inv.gross_quantity AS SIGNED)), 0) as total_available_quantity
  FROM inventory inv
  WHERE (inv.name = ? OR inv.item_code = ?)
  AND CAST(inv.gross_quantity AS SIGNED) > 0
  AND inv.approve_grn = 'yes'
`;

export const CREATE_BATCH_ALLOCATION = `
  INSERT INTO bom_product_item_batches 
    (batch_id, bom_product_item_id, self_batch_no, allocated_qty, inventory_id)
  VALUES (?, ?, ?, ?, ?)
`;

export const UPDATE_BATCH_ALLOCATION = `
  UPDATE bom_product_item_batches
  SET allocated_qty = ?
  WHERE batch_id = ?
`;

export const DELETE_BATCH_ALLOCATION = `
  DELETE FROM bom_product_item_batches
  WHERE batch_id = ?
`;

export const UPDATE_COMPONENT_ALLOCATION_STATUS = `
  UPDATE bom_product_items
  SET allocated_status = ?
  WHERE id = ?
`;

export const CHECK_COMPONENT_ALLOCATION_STATUS = `
  SELECT 
    bpi.quantitly_in_product as required_quantity,
    COALESCE(SUM(bpib.allocated_qty), 0) as total_allocated_quantity
  FROM bom_product_items bpi
  LEFT JOIN bom_product_item_batches bpib ON bpi.id = bpib.bom_product_item_id
  WHERE bpi.id = ?
  GROUP BY bpi.id
`;

export const GET_MRP_SUMMARY_REPORT = `
  SELECT 
    b.bom_id,
    b.customer_name,
    b.so_date,
    COUNT(DISTINCT bp.bom_product_id) as total_products,
    COUNT(DISTINCT bpi.id) as total_components,
    SUM(CASE WHEN bpi.allocated_status = 'Allocated' THEN 1 ELSE 0 END) as allocated_components,
    SUM(CASE WHEN bpi.allocated_status = 'Partially Allocated' THEN 1 ELSE 0 END) as partially_allocated_components,
    SUM(CASE WHEN bpi.allocated_status = 'Pending' THEN 1 ELSE 0 END) as pending_components
  FROM bom b
  LEFT JOIN bom_products bp ON b.bom_id = bp.bom_id
  LEFT JOIN bom_product_items bpi ON bp.product_item_id = bpi.item_master_id
  GROUP BY b.bom_id
  ORDER BY b.so_date DESC
`;

export const GET_INVENTORY_SHORTAGES = `
  SELECT 
    im.item_id,
    im.item_name,
    im.item_code,
    im.unit_of_measurement,
    COALESCE(SUM(inv.gross_quantity), 0) as available_quantity,
    SUM(bpi.quantitly_in_product) as total_required_quantity,
    GREATEST(SUM(bpi.quantitly_in_product) - COALESCE(SUM(inv.gross_quantity), 0), 0) as shortage_quantity
  FROM bom_product_items bpi
  JOIN item_master im ON bpi.rm_pm_item_id = im.item_id
  LEFT JOIN inventory inv ON im.item_id = inv.item_type_id
  GROUP BY im.item_id
  HAVING shortage_quantity > 0
  ORDER BY shortage_quantity DESC
`;

export const GET_COMPONENT_DETAILS_WITH_BATCHES = `
  SELECT 
    bpi.id,
    CASE 
      WHEN bpi.name = 'Auto-Created Component' THEN im.item_name
      ELSE bpi.name 
    END as component_name,
    bpi.quantitly_in_product as required_quantity,
    bpi.item_master_id,
    bpi.rm_pm_item_id,
    bpi.allocated_status,
    im.item_name as raw_material_name,
    im.item_code,
    im.unit_of_measurement,
    COALESCE((
      SELECT SUM(inv.gross_quantity) 
      FROM inventory inv 
      WHERE inv.name = im.item_name OR inv.item_code = im.item_code
    ), 0) as total_available_quantity,
    (SELECT COALESCE(SUM(allocated_qty), 0) FROM bom_product_item_batches WHERE bom_product_item_id = bpi.id) as total_allocated_quantity,
    bpib.batch_id,
    bpib.self_batch_no,
    bpib.allocated_qty,
    inv.id as inventory_id,
    inv.supplier_name,
    inv.supplier_batch_no,
    inv.inward_date,
    inv.gross_quantity as batch_gross_quantity,
    inv.used_quantity as batch_used_quantity,
    inv.disposed_quantity as batch_disposed_quantity,
    inv.recovery_quantity as batch_recovery_quantity
  FROM bom_product_items bpi
  LEFT JOIN item_master im ON bpi.rm_pm_item_id = im.item_id
  LEFT JOIN bom_product_item_batches bpib ON bpi.id = bpib.bom_product_item_id
  LEFT JOIN inventory inv ON bpib.inventory_id = inv.id
  WHERE bpi.id = ?
  ORDER BY inv.inward_date DESC
`;

export const GET_COMPONENT_BASIC_INFO = `
  SELECT 
    bpi.id,
    CASE 
      WHEN bpi.name = 'Auto-Created Component' THEN im.item_name
      ELSE bpi.name 
    END as component_name,
    bpi.quantitly_in_product as required_quantity,
    bpi.item_master_id,
    bpi.rm_pm_item_id,
    bpi.allocated_status,
    im.item_name as raw_material_name,
    im.item_code,
    im.unit_of_measurement,
    COALESCE((
      SELECT SUM(inv.gross_quantity) 
      FROM inventory inv 
      WHERE inv.name = im.item_name OR inv.item_code = im.item_code
    ), 0) as total_available_quantity,
    (SELECT COALESCE(SUM(allocated_qty), 0) FROM bom_product_item_batches WHERE bom_product_item_id = bpi.id) as total_allocated_quantity
  FROM bom_product_items bpi
  LEFT JOIN item_master im ON bpi.rm_pm_item_id = im.item_id
  WHERE bpi.id = ?
`;

// Add after existing queries:

// Lock allocation - update used_quantity in inventory
export const LOCK_BATCH_ALLOCATION = `
  UPDATE inventory 
  SET used_quantity = used_quantity + ?
  WHERE id = ?
`;

// Update bom_products lock status
export const UPDATE_PRODUCT_LOCK_STATUS = `
  UPDATE bom_products 
  SET \`lock\` = 'Yes'
  WHERE product_item_id = ?
`;

// Check if product is already locked
export const CHECK_PRODUCT_LOCK_STATUS = `
  SELECT \`lock\` FROM bom_products WHERE product_item_id = ?
`;

// Get all allocations for a product to lock
export const GET_PRODUCT_ALLOCATIONS_TO_LOCK = `
  SELECT 
    bpib.batch_id,
    bpib.allocated_qty,
    bpib.inventory_id
  FROM bom_product_item_batches bpib
  JOIN bom_product_items bpi ON bpib.bom_product_item_id = bpi.id
  WHERE bpi.item_master_id = ?
`;

// Update allocation in bom_product_item_batches
export const UPDATE_BATCH_ALLOCATION_QTY = `
  UPDATE bom_product_item_batches
  SET allocated_qty = ?
  WHERE batch_id = ?
`;

// Delete specific batch allocation
export const DELETE_SPECIFIC_BATCH_ALLOCATION = `
  DELETE FROM bom_product_item_batches
  WHERE batch_id = ? AND bom_product_item_id = ?
`;