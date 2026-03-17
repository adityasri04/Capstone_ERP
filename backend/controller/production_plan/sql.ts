// Fetch all BOMs for production planning
export const GET_ALL_BOMS = `
  SELECT 
    b.bom_id,
    b.sales_order_id,
    b.customer_name,
    b.company_name,
    b.so_date,
    sco.proposed_delivery_date,
    COUNT(DISTINCT bp.bom_product_id) AS product_count,
    COUNT(DISTINCT pp.plan_id) AS plan_count,
    SUM(CASE WHEN pp.production_completed = 'Yes' THEN 1 ELSE 0 END) AS completed_plans
  FROM bom b
  LEFT JOIN sales_closed_order sco ON b.sales_order_id = sco.sales_closed_order_id
  LEFT JOIN bom_products bp ON b.bom_id = bp.bom_id
  LEFT JOIN production_plan pp ON bp.bom_product_id = pp.bom_product_id
  GROUP BY b.bom_id
  ORDER BY b.so_date DESC
`;

// Get BOM details by ID with sales order information
export const GET_BOM_BY_ID = `
  SELECT 
    b.*,
    sco.proposed_delivery_date,
    sco.delivery_challan,
    sco.payment_method,
    sco.delivery_by,
    sco.address,
    sco.price_basis,
    sco.delivery_schedule,
    sco.payment_terms,
    sco.transportation,
    sco.warranty_period,
    sco.status,
    sco.date as sales_order_date
  FROM bom b
  LEFT JOIN sales_closed_order sco ON b.sales_order_id = sco.sales_closed_order_id
  WHERE b.bom_id = ?
`;

// Get products for a BOM
export const GET_BOM_PRODUCTS = `
  SELECT 
    bp.bom_product_id,
    bp.bom_id,
    bp.sales_order_item_id,
    bp.product_item_id,
    bp.quantity,
    scol.product_name,
    scol.quantity as so_quantity,
    scol.hsn_code,
    im.item_name,
    im.item_code,
    im.specification,
    pp.plan_id,
    pp.plan_name,
    pp.production_completed
  FROM bom_products bp
  LEFT JOIN sc_orders_list scol ON bp.sales_order_item_id = scol.id
  LEFT JOIN item_master im ON bp.product_item_id = im.item_id
  LEFT JOIN production_plan pp ON bp.bom_product_id = pp.bom_product_id
  WHERE bp.bom_id = ?
  ORDER BY scol.product_name
`;

// Get product details by BOM product ID
export const GET_PRODUCT_BY_BOM_PRODUCT_ID = `
  SELECT 
    bp.bom_product_id,
    bp.bom_id,
    bp.sales_order_item_id,
    bp.product_item_id,
    bp.quantity,
    scol.product_name,
    scol.quantity as so_quantity,
    scol.hsn_code,
    im.item_name,
    im.item_code,
    im.specification,
    b.customer_name,
    b.company_name,
    b.so_date,
    sco.proposed_delivery_date
  FROM bom_products bp
  LEFT JOIN sc_orders_list scol ON bp.sales_order_item_id = scol.id
  LEFT JOIN item_master im ON bp.product_item_id = im.item_id
  LEFT JOIN bom b ON bp.bom_id = b.bom_id
  LEFT JOIN sales_closed_order sco ON b.sales_order_id = sco.sales_closed_order_id
  WHERE bp.bom_product_id = ?
`;

// Check if a product already has a production plan
export const CHECK_PRODUCT_HAS_PLAN = `
  SELECT COUNT(*) as plan_count
  FROM production_plan
  WHERE bom_product_id = ?
`;

// Create a new production plan
export const CREATE_PRODUCTION_PLAN = `
  INSERT INTO production_plan (
    bom_product_id,
    plan_name,
    production_completed
  )
  VALUES (?, ?, ?)
`;

// Update a production plan
export const UPDATE_PRODUCTION_PLAN = `
  UPDATE production_plan
  SET 
    plan_name = ?,
    production_completed = ?
  WHERE plan_id = ?
`;

// Delete a production plan
export const DELETE_PRODUCTION_PLAN = `
  DELETE FROM production_plan
  WHERE plan_id = ?
`;

// Get production plan by ID
export const GET_PRODUCTION_PLAN_BY_ID = `
  SELECT 
    pp.*,
    bp.bom_id,
    bp.sales_order_item_id,
    bp.product_item_id,
    bp.quantity,
    scol.product_name,
    scol.hsn_code,
    im.item_name,
    im.item_code
  FROM production_plan pp
  JOIN bom_products bp ON pp.bom_product_id = bp.bom_product_id
  LEFT JOIN sc_orders_list scol ON bp.sales_order_item_id = scol.id
  LEFT JOIN item_master im ON bp.product_item_id = im.item_id
  WHERE pp.plan_id = ?
`;

// Get all plans for a BOM product
export const GET_PLANS_BY_BOM_PRODUCT_ID = `
  SELECT *
  FROM production_plan
  WHERE bom_product_id = ?
  ORDER BY plan_name
`;

// Create a production step
export const CREATE_PRODUCTION_STEP = `
  INSERT INTO production_plan_step (
    plan_id,
    step_name,
    step_order,
    inhouse,
    parameter_qty,
    uom,
    step_status,
    inhouse_location_area_operator_name,
    inhouse_start_date,
    inhouse_end_date,
    wo_number,
    mat_dispatch_date,
    contractor_name,
    mat_received_date,
    wo_date
  )
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

// Update a production step
export const UPDATE_PRODUCTION_STEP = `
  UPDATE production_plan_step
  SET
    step_name = ?,
    step_order = ?,
    inhouse = ?,
    parameter_qty = ?,
    uom = ?,
    step_status = ?,
    inhouse_location_area_operator_name = ?,
    inhouse_start_date = ?,
    inhouse_end_date = ?,
    wo_number = ?,
    mat_dispatch_date = ?,
    contractor_name = ?,
    mat_received_date = ?,
    wo_date = ?
  WHERE step_id = ?
`;

// Delete a production step
export const DELETE_PRODUCTION_STEP = `
  DELETE FROM production_plan_step
  WHERE step_id = ?
`;

// Get all steps for a production plan
export const GET_STEPS_BY_PLAN_ID = `
  SELECT *
  FROM production_plan_step
  WHERE plan_id = ?
  ORDER BY step_order
`;

// Get step by ID
export const GET_STEP_BY_ID = `
  SELECT *
  FROM production_plan_step
  WHERE step_id = ?
`;

// Create a step parameter
export const CREATE_STEP_PARAMETER = `
  INSERT INTO production_step_parameter (
    step_id,
    param_name,
    param_value,
    actual_value,
    production_parameter_type,
    check_box
  )
  VALUES (?, ?, ?, ?, ?, ?)
`;

// Update a step parameter
export const UPDATE_STEP_PARAMETER = `
  UPDATE production_step_parameter
  SET
    param_name = ?,
    param_value = ?,
    actual_value = ?,
    production_parameter_type = ?,
    check_box = ?
  WHERE production_parameter_id = ?
`;

// Delete a step parameter
export const DELETE_STEP_PARAMETER = `
  DELETE FROM production_step_parameter
  WHERE production_parameter_id = ?
`;

// Delete all parameters for a step
export const DELETE_ALL_STEP_PARAMETERS = `
  DELETE FROM production_step_parameter
  WHERE step_id = ?
`;

// Get all parameters for a step
export const GET_PARAMETERS_BY_STEP_ID = `
  SELECT *
  FROM production_step_parameter
  WHERE step_id = ?
  ORDER BY production_parameter_type, param_name
`;

// Get parameter by ID
export const GET_PARAMETER_BY_ID = `
  SELECT *
  FROM production_step_parameter
  WHERE production_parameter_id = ?
`;

// Create a daily log entry
export const CREATE_DAILY_LOG = `
  INSERT INTO production_daily_logs (
    step_id,
    log_date,
    daily_qty,
    remarks
  )
  VALUES (?, ?, ?, ?)
`;

// Update a daily log entry
export const UPDATE_DAILY_LOG = `
  UPDATE production_daily_logs
  SET
    log_date = ?,
    daily_qty = ?,
    remarks = ?
  WHERE log_id = ?
`;

// Delete a daily log entry
export const DELETE_DAILY_LOG = `
  DELETE FROM production_daily_logs
  WHERE log_id = ?
`;

// Get all daily logs for a step
export const GET_DAILY_LOGS_BY_STEP_ID = `
  SELECT *
  FROM production_daily_logs
  WHERE step_id = ?
  ORDER BY log_date DESC
`;

// Get daily log by ID
export const GET_DAILY_LOG_BY_ID = `
  SELECT *
  FROM production_daily_logs
  WHERE log_id = ?
`;

// Get full plan with steps, parameters, and daily logs
export const GET_FULL_PLAN = `
  SELECT 
    pp.plan_id,
    pp.bom_product_id,
    pp.plan_name,
    pp.production_completed,
    bp.quantity as product_quantity,
    scol.product_name,
    scol.hsn_code,
    pps.step_id,
    pps.step_name,
    pps.step_order,
    pps.inhouse,
    pps.parameter_qty,
    pps.uom,
    pps.step_status,
    pps.inhouse_location_area_operator_name,
    pps.inhouse_start_date,
    pps.inhouse_end_date,
    pps.wo_number,
    pps.mat_dispatch_date,
    pps.contractor_name,
    pps.mat_received_date,
    pps.wo_date,
    psp.production_parameter_id,
    psp.param_name,
    psp.param_value,
    psp.actual_value,
    psp.production_parameter_type,
    psp.check_box
  FROM production_plan pp
  JOIN bom_products bp ON pp.bom_product_id = bp.bom_product_id
  LEFT JOIN sc_orders_list scol ON bp.sales_order_item_id = scol.id
  LEFT JOIN production_plan_step pps ON pp.plan_id = pps.plan_id
  LEFT JOIN production_step_parameter psp ON pps.step_id = psp.step_id
  WHERE pp.plan_id = ?
  ORDER BY pps.step_order, psp.production_parameter_type
`;

// Update step status
export const UPDATE_STEP_STATUS = `
  UPDATE production_plan_step
  SET step_status = ?
  WHERE step_id = ?
`;

// Calculate total completed quantity for a step from daily logs
export const GET_STEP_COMPLETED_QUANTITY = `
  SELECT COALESCE(SUM(daily_qty), 0) as completed_quantity
  FROM production_daily_logs
  WHERE step_id = ?
`;

// Check and update production_completed status based on all steps being completed
export const CHECK_AND_UPDATE_PLAN_COMPLETION = `
  UPDATE production_plan pp
  SET pp.production_completed = 
    CASE 
      WHEN (
        SELECT COUNT(*) 
        FROM production_plan_step pps 
        WHERE pps.plan_id = pp.plan_id AND pps.step_status = 'pending'
      ) = 0 THEN 'Yes'
      ELSE 'No'
    END
  WHERE pp.plan_id = ?
`;

// Get summary of all plans with completion status
export const GET_PLANS_SUMMARY = `
  SELECT 
    pp.plan_id, 
    pp.plan_name,
    pp.bom_product_id,
    pp.production_completed,
    bp.quantity as target_quantity,
    scol.product_name,
    b.customer_name,
    b.company_name,
    COUNT(pps.step_id) as total_steps,
    SUM(CASE WHEN pps.step_status = 'completed' THEN 1 ELSE 0 END) as completed_steps,
    MIN(pps.inhouse_start_date) as earliest_start_date,
    MAX(pps.inhouse_end_date) as latest_end_date
  FROM production_plan pp
  JOIN bom_products bp ON pp.bom_product_id = bp.bom_product_id
  JOIN bom b ON bp.bom_id = b.bom_id
  LEFT JOIN sc_orders_list scol ON bp.sales_order_item_id = scol.id
  LEFT JOIN production_plan_step pps ON pp.plan_id = pps.plan_id
  GROUP BY pp.plan_id
  ORDER BY pp.plan_id DESC
`;

// Get all steps with completed quantity and status
export const GET_STEPS_WITH_COMPLETION = `
  SELECT 
    pps.*,
    COALESCE(SUM(pdl.daily_qty), 0) as completed_qty,
    (
      CASE 
        WHEN COALESCE(SUM(pdl.daily_qty), 0) >= pps.parameter_qty THEN 'Yes'
        ELSE 'No'
      END
    ) as fully_completed
  FROM production_plan_step pps
  LEFT JOIN production_daily_logs pdl ON pps.step_id = pdl.step_id
  WHERE pps.plan_id = ?
  GROUP BY pps.step_id
  ORDER BY pps.step_order
`;

// Get recent plans with their statuses
export const GET_RECENT_PLANS = `
  SELECT 
    pp.plan_id, 
    pp.plan_name,
    pp.production_completed,
    bp.bom_product_id,
    bp.quantity,
    b.customer_name,
    b.company_name,
    scol.product_name,
    MIN(pps.inhouse_start_date) as start_date,
    MAX(pps.inhouse_end_date) as end_date
  FROM production_plan pp
  JOIN bom_products bp ON pp.bom_product_id = bp.bom_product_id
  JOIN bom b ON bp.bom_id = b.bom_id
  LEFT JOIN sc_orders_list scol ON bp.sales_order_item_id = scol.id
  LEFT JOIN production_plan_step pps ON pp.plan_id = pps.plan_id
  GROUP BY pp.plan_id
  ORDER BY MAX(pps.inhouse_end_date) DESC
  LIMIT 10
`;

// Add these queries to sql.ts

// Get all item master items for search
export const GET_ALL_ITEM_MASTER_ITEMS = `
  SELECT item_id, item_name, item_code, specification, item_type
  FROM item_master
  WHERE item_name IS NOT NULL
  ORDER BY item_name
`;

// Create a step item
export const CREATE_STEP_ITEM = `
  INSERT INTO production_plan_step_items_list (
    step_id,
    item_name,
    item_type
  )
  VALUES (?, ?, ?)
`;

// Get step items by step ID
export const GET_STEP_ITEMS_BY_STEP_ID = `
  SELECT *
  FROM production_plan_step_items_list
  WHERE step_id = ?
  ORDER BY item_type, item_name
`;

// Delete step item
export const DELETE_STEP_ITEM = `
  DELETE FROM production_plan_step_items_list
  WHERE item_id = ?
`;

// Delete all items for a step
export const DELETE_ALL_STEP_ITEMS = `
  DELETE FROM production_plan_step_items_list
  WHERE step_id = ?
`;