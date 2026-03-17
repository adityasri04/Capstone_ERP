// Work Order Queries
export const GET_ALL_WORK_ORDERS = `
  SELECT * 
  FROM work_orders 
`;

export const GET_WORK_ORDER_BY_ID = `
  SELECT * 
  FROM work_orders 
  WHERE wo_id = ?
`;

export const GET_WORK_ORDER_BY_NUMBER = `
  SELECT * 
  FROM work_orders 
  WHERE wo_number = ?
`;

export const CREATE_WORK_ORDER = `
  INSERT INTO work_orders (
    contractor_id, 
    contractor_name, 
    address, 
    email, 
    gstin,
    wo_number, 
    wo_date, 
    sales_order_number, 
    price_basis, 
    start_date, 
    end_date,
    plan_id, 
    delivery_schedule, 
    payment_terms, 
    transportation,
    status, 
    shipping_name, 
    shipping_address, 
    shipping_contact_no, 
    shipping_email,
    gst
  ) 
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const UPDATE_WORK_ORDER = `
  UPDATE work_orders 
  SET 
    contractor_id = ?, 
    contractor_name = ?, 
    address = ?, 
    email = ?, 
    gstin = ?,
    wo_date = ?, 
    sales_order_number = ?, 
    price_basis = ?, 
    start_date = ?, 
    end_date = ?,
    plan_id = ?, 
    delivery_schedule = ?, 
    payment_terms = ?, 
    transportation = ?,
    status = ?, 
    shipping_name = ?, 
    shipping_address = ?, 
    shipping_contact_no = ?, 
    shipping_email = ?,
    gst = ?
  WHERE wo_id = ?
`;

export const DELETE_WORK_ORDER = `
  DELETE FROM work_orders 
  WHERE wo_id = ?
`;

export const UPDATE_WORK_ORDER_STATUS = `
  UPDATE work_orders 
  SET status = ? 
  WHERE wo_id = ?
`;

export const UPDATE_WORK_ORDER_TOTAL = `
  UPDATE work_orders 
  SET total = (
    SELECT COALESCE(SUM(total_price), 0) 
    FROM work_order_services 
    WHERE wo_number = work_orders.wo_number
  )
  WHERE wo_number = ?
`;

// Contractor related queries for work order
export const GET_ALL_CONTRACTORS = `
  SELECT 
    contractor_id,
    contractor_name,
    address,
    email_id,
    contact_no,
    payment_terms
  FROM contractors
  ORDER BY contractor_name
`;

export const GET_CONTRACTOR_BY_ID = `
  SELECT *
  FROM contractors
  WHERE contractor_id = ?
`;

// Production Plan step queries
export const GET_AVAILABLE_WO_NUMBERS = `
  SELECT 
    ps.step_id,
    ps.step_name,
    ps.wo_number,
    pp.plan_id,
    pp.plan_name,
    pp.bom_product_id
  FROM production_plan_step ps
  JOIN production_plan pp ON ps.plan_id = pp.plan_id
  WHERE 
    ps.wo_number IS NOT NULL 
    AND ps.wo_number != '' 
    AND ps.inhouse = 'No'
    AND ps.wo_number NOT IN (SELECT wo_number FROM work_orders)
  ORDER BY ps.wo_number
`;

export const GET_STEP_BY_WO_NUMBER = `
  SELECT 
    ps.*,
    pp.plan_name,
    pp.bom_product_id
  FROM production_plan_step ps
  JOIN production_plan pp ON ps.plan_id = pp.plan_id
  WHERE ps.wo_number = ?
`;

export const GET_STEP_ITEMS_BY_STEP_ID = `
  SELECT *
  FROM production_plan_step_items_list
  WHERE step_id = ?
  ORDER BY item_type, item_name
`;

export const GET_STEP_PARAMETERS_BY_STEP_ID = `
  SELECT *
  FROM production_step_parameter
  WHERE step_id = ?
  ORDER BY production_parameter_type, param_name
`;

// Work Order Services queries
export const GET_SERVICES_BY_WO_NUMBER = `
  SELECT *
  FROM work_order_services
  WHERE wo_number = ?
  ORDER BY created_at
`;

export const GET_SERVICE_BY_ID = `
  SELECT *
  FROM work_order_services
  WHERE service_id = ?
`;

export const CREATE_SERVICE = `
  INSERT INTO work_order_services (
    service_code,
    service_name,
    qty,
    unit_price,
    wo_number
  )
  VALUES (?, ?, ?, ?, ?)
`;

export const UPDATE_SERVICE = `
  UPDATE work_order_services
  SET
    service_code = ?,
    service_name = ?,
    qty = ?,
    unit_price = ?
  WHERE service_id = ?
`;

export const DELETE_SERVICE = `
  DELETE FROM work_order_services
  WHERE service_id = ?
`;

// Work Order GRN queries
export const CREATE_WORK_ORDER_GRN = `
  INSERT INTO work_order_grn (
    grn_id,
    wo_id,
    wo_number,
    grn_number,
    grn_date,
    remarks,
    status
  )
  VALUES (?, ?, ?, ?, ?, ?, ?)
`;

export const GET_GRN_BY_ID = `
  SELECT *
  FROM work_order_grn
  WHERE grn_id = ?
`;

export const GET_GRNS_BY_WO_ID = `
  SELECT *
  FROM work_order_grn
  WHERE wo_id = ?
  ORDER BY grn_date DESC
`;

export const GET_GRNS_BY_WO_NUMBER = `
  SELECT *
  FROM work_order_grn
  WHERE wo_number = ?
  ORDER BY grn_date DESC
`;

export const UPDATE_WORK_ORDER_GRN = `
  UPDATE work_order_grn
  SET
    grn_date = ?,
    remarks = ?,
    status = ?
  WHERE grn_id = ?
`;

export const DELETE_WORK_ORDER_GRN = `
  DELETE FROM work_order_grn
  WHERE grn_id = ?
`;

// Work Order GRN Items queries
export const GET_GRN_ITEMS_BY_GRN_ID = `
  SELECT *
  FROM work_order_grn_items
  WHERE grn_id = ?
  ORDER BY item_name
`;

export const CREATE_GRN_ITEM = `
  INSERT INTO work_order_grn_items (
    grn_id,
    item_name,
    ordered_qty,
    received_qty,
    accepted_qty
  )
  VALUES (?, ?, ?, ?, ?)
`;

export const UPDATE_GRN_ITEM = `
  UPDATE work_order_grn_items
  SET
    ordered_qty = ?,
    received_qty = ?,
    accepted_qty = ?
  WHERE item_id = ?
`;

export const DELETE_GRN_ITEM = `
  DELETE FROM work_order_grn_items
  WHERE item_id = ?
`;

// Helper queries
export const GET_NEXT_WO_GRN_NUMBER = `
  SELECT 
    COALESCE(MAX(CAST(SUBSTRING(grn_number, 9) AS UNSIGNED)), 0) + 1 as next_number
  FROM work_order_grn
  WHERE grn_number LIKE CONCAT('WO-GRN-', ?)
`;

export const CHECK_IF_ALL_GRNS_ACCEPTED = `
  SELECT 
    COUNT(*) as total_grns,
    SUM(CASE WHEN status = 'Accepted' THEN 1 ELSE 0 END) as accepted_grns
  FROM work_order_grn
  WHERE wo_id = ?
`;

// Get Work Order with related details
export const GET_WORK_ORDER_FULL_DETAILS = `
  SELECT 
    wo.*,
    (SELECT COUNT(*) FROM work_order_services WHERE wo_number = wo.wo_number) as service_count,
    (SELECT COUNT(*) FROM work_order_grn WHERE wo_id = wo.wo_id) as grn_count,
    ps.step_id,
    ps.step_name,
    ps.step_order,
    ps.parameter_qty,
    ps.uom,
    ps.step_status,
    pp.plan_id,
    pp.plan_name,
    pp.bom_product_id
  FROM work_orders wo
  LEFT JOIN production_plan_step ps ON wo.wo_number = ps.wo_number
  LEFT JOIN production_plan pp ON ps.plan_id = pp.plan_id
  WHERE wo.wo_id = ?
`;