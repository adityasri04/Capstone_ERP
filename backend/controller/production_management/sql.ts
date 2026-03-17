// Get all BOMs for production management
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

// Get products for a BOM with production plan information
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

// Get product details by BOM product ID with production plan and steps
export const GET_PRODUCT_WITH_PLAN_BY_BOM_PRODUCT_ID = `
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
    im.model_no,
    im.specification,
    b.customer_name,
    b.company_name,
    b.so_date,
    sco.proposed_delivery_date,
    pp.plan_id,
    pp.plan_name,
    pp.production_completed
  FROM bom_products bp
  LEFT JOIN sc_orders_list scol ON bp.sales_order_item_id = scol.id
  LEFT JOIN item_master im ON bp.product_item_id = im.item_id
  LEFT JOIN bom b ON bp.bom_id = b.bom_id
  LEFT JOIN sales_closed_order sco ON b.sales_order_id = sco.sales_closed_order_id
  LEFT JOIN production_plan pp ON bp.bom_product_id = pp.bom_product_id
  WHERE bp.bom_product_id = ?
`;

// Get all steps for a product with detailed information
export const GET_STEPS_BY_PRODUCT_ID = `
  SELECT 
    pps.*,
    COUNT(CASE WHEN psp.production_parameter_type = 'step' THEN 1 END) as total_params,
    SUM(CASE WHEN psp.check_box = 'Yes' AND psp.production_parameter_type = 'step' THEN 1 ELSE 0 END) as completed_params,
    COALESCE(SUM(pdl.daily_qty), 0) as completed_qty
  FROM production_plan pp
  JOIN production_plan_step pps ON pp.plan_id = pps.plan_id
  LEFT JOIN production_step_parameter psp ON pps.step_id = psp.step_id
  LEFT JOIN production_daily_logs pdl ON pps.step_id = pdl.step_id
  WHERE pp.bom_product_id = ?
  GROUP BY pps.step_id
  ORDER BY pps.step_order
`;

// Get step details with parameters and daily logs
export const GET_STEP_WITH_DETAILS = `
  SELECT 
    pps.*,
    COUNT(psp.production_parameter_id) as total_params,
    SUM(CASE WHEN psp.check_box = 'Yes' AND psp.production_parameter_type = 'step' THEN 1 ELSE 0 END) as completed_params
  FROM production_plan_step pps
  LEFT JOIN production_step_parameter psp ON pps.step_id = psp.step_id
  WHERE pps.step_id = ?
  GROUP BY pps.step_id
`;

// Get all parameters for a step
export const GET_PARAMETERS_BY_STEP_ID = `
  SELECT *
  FROM production_step_parameter
  WHERE step_id = ?
  ORDER BY production_parameter_type, param_name
`;

// Get all daily logs for a step
export const GET_DAILY_LOGS_BY_STEP_ID = `
  SELECT *
  FROM production_daily_logs
  WHERE step_id = ?
  ORDER BY log_date DESC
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

// Get daily log by ID
export const GET_DAILY_LOG_BY_ID = `
  SELECT *
  FROM production_daily_logs
  WHERE log_id = ?
`;

// Update step status
export const UPDATE_STEP_STATUS = `
  UPDATE production_plan_step
  SET step_status = ?
  WHERE step_id = ?
`;

// Update step parameter actual value
export const UPDATE_PARAMETER_ACTUAL_VALUE = `
  UPDATE production_step_parameter
  SET actual_value = ?
  WHERE production_parameter_id = ?
`;

// Update parameter checkbox
export const UPDATE_PARAMETER_CHECKBOX = `
  UPDATE production_step_parameter
  SET check_box = ?
  WHERE production_parameter_id = ?
`;

// Calculate total completed quantity for a step from daily logs
export const GET_STEP_COMPLETED_QUANTITY = `
  SELECT COALESCE(SUM(daily_qty), 0) as completed_quantity
  FROM production_daily_logs
  WHERE step_id = ?
`;

// Check and update step status based on completed quantity
export const UPDATE_STEP_STATUS_BY_QUANTITY = `
  UPDATE production_plan_step
  SET step_status = 
    CASE 
      WHEN (SELECT COALESCE(SUM(daily_qty), 0) FROM production_daily_logs WHERE step_id = ?) >= parameter_qty THEN 'completed'
      ELSE 'pending'
    END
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


// Get recent daily logs for activity feed
export const GET_RECENT_DAILY_LOGS = `
  SELECT 
    pdl.*,
    pps.step_name,
    pps.plan_id,
    pp.plan_name,
    pp.bom_product_id,
    bp.bom_id,
    scol.product_name
  FROM production_daily_logs pdl
  JOIN production_plan_step pps ON pdl.step_id = pps.step_id
  JOIN production_plan pp ON pps.plan_id = pp.plan_id
  JOIN bom_products bp ON pp.bom_product_id = bp.bom_product_id
  LEFT JOIN sc_orders_list scol ON bp.sales_order_item_id = scol.id
  ORDER BY pdl.log_date DESC, pdl.log_id DESC
  LIMIT 20
`;

// Get step completion progress by day
export const GET_STEP_PROGRESS_BY_DATE = `
  SELECT 
    pdl.log_date,
    SUM(pdl.daily_qty) as daily_completed,
    SUM(SUM(pdl.daily_qty)) OVER (ORDER BY pdl.log_date) as cumulative_completed
  FROM production_daily_logs pdl
  WHERE pdl.step_id = ?
  GROUP BY pdl.log_date
  ORDER BY pdl.log_date
`;

// Get all uncompleted steps
export const GET_UNCOMPLETED_STEPS = `
  SELECT 
    pps.*,
    pp.plan_name,
    pp.bom_product_id,
    scol.product_name,
    b.customer_name,
    b.company_name,
    COUNT(psp.production_parameter_id) as total_params,
    SUM(CASE WHEN psp.check_box = 'Yes' AND psp.production_parameter_type = 'step' THEN 1 ELSE 0 END) as completed_params
  FROM production_plan_step pps
  JOIN production_plan pp ON pps.plan_id = pp.plan_id
  JOIN bom_products bp ON pp.bom_product_id = bp.bom_product_id
  JOIN bom b ON bp.bom_id = b.bom_id
  LEFT JOIN sc_orders_list scol ON bp.sales_order_item_id = scol.id
  LEFT JOIN production_step_parameter psp ON pps.step_id = psp.step_id AND psp.production_parameter_type = 'step'
  WHERE pps.step_status = 'pending'
  GROUP BY pps.step_id
  ORDER BY b.customer_name, scol.product_name, pps.step_order
`;

// Add these queries to the existing file

// Check if all steps for a production plan are completed
export const CHECK_ALL_STEPS_COMPLETED = `
  SELECT 
    pp.plan_id,
    COUNT(pps.step_id) AS total_steps,
    SUM(CASE WHEN pps.step_status = 'completed' THEN 1 ELSE 0 END) AS completed_steps
  FROM production_plan pp
  JOIN production_plan_step pps ON pp.plan_id = pps.plan_id
  WHERE pp.plan_id = ?
  GROUP BY pp.plan_id
`;

// Get product details for inventory addition
export const GET_PRODUCT_DETAILS_FOR_INVENTORY = `
  SELECT 
    bp.bom_product_id,
    bp.quantity,
    im.item_id,
    im.item_type,
    im.item_code,
    im.item_name,
    im.unit_of_measurement,
    im.purchase_rate,
    im.mrp,
    im.gst,
    im.discount
  FROM bom_products bp
  JOIN production_plan pp ON bp.bom_product_id = pp.bom_product_id
  JOIN item_master im ON bp.product_item_id = im.item_id
  WHERE pp.plan_id = ?
`;

// Update production plan to mark it as closed and inventory added
export const UPDATE_PLAN_INVENTORY_ADDED = `
  UPDATE production_plan
  SET 
    production_completed = 'Yes',
`;

export const UPDATE_STEP_STATUS_BY_CHECKBOX = `
  UPDATE production_plan_step pps
  SET pps.step_status = 
    CASE 
      WHEN (
        SELECT COUNT(*) 
        FROM production_step_parameter psp 
        WHERE psp.step_id = ? 
        AND psp.production_parameter_type = 'step'
        AND psp.check_box = 'No'
      ) = 0 
      AND (
        SELECT COUNT(*) 
        FROM production_step_parameter psp 
        WHERE psp.step_id = ? 
        AND psp.production_parameter_type = 'step'
      ) > 0
      THEN 'completed'
      ELSE 'pending'
    END
  WHERE pps.step_id = ?
`;
export const GET_PRODUCTION_SUMMARY = `
  SELECT 
    COUNT(DISTINCT pp.plan_id) as total_plans,
    SUM(CASE WHEN pp.production_completed = 'Yes' THEN 1 ELSE 0 END) as completed_plans,
    COUNT(DISTINCT pps.step_id) as total_steps,
    SUM(CASE WHEN pps.step_status = 'completed' THEN 1 ELSE 0 END) as completed_steps,
    COUNT(DISTINCT psp.production_parameter_id) as total_parameters,
    SUM(CASE WHEN psp.check_box = 'Yes' AND psp.production_parameter_type = 'step' THEN 1 ELSE 0 END) as completed_parameters
  FROM production_plan pp
  LEFT JOIN production_plan_step pps ON pp.plan_id = pps.plan_id
  LEFT JOIN production_step_parameter psp ON pps.step_id = psp.step_id
`;

export const GET_STEPS_WITH_COMPLETION = `
  SELECT 
    pps.*,
    COUNT(psp.production_parameter_id) as total_params,
    SUM(CASE WHEN psp.check_box = 'Yes' AND psp.production_parameter_type = 'step' THEN 1 ELSE 0 END) as completed_params,
    (
      CASE 
        WHEN COUNT(psp.production_parameter_id) > 0 
        AND SUM(CASE WHEN psp.check_box = 'No' AND psp.production_parameter_type = 'step' THEN 1 ELSE 0 END) = 0
        THEN 'Yes'
        ELSE 'No'
      END
    ) as fully_completed
  FROM production_plan_step pps
  LEFT JOIN production_step_parameter psp ON pps.step_id = psp.step_id AND psp.production_parameter_type = 'step'
  WHERE pps.plan_id = ?
  GROUP BY pps.step_id
  ORDER BY pps.step_order
`;