export const GET_ALL_SALES_ORDERS = `
  SELECT * FROM sales_closed_order WHERE status = 'sales' ORDER BY sales_closed_order_id DESC
`;

export const GET_SALES_ORDER_BY_ID = `
  SELECT * FROM sales_closed_order WHERE sales_closed_order_id = ?
`;

// Update CREATE_SALES_ORDER query to include total and gst fields
export const CREATE_SALES_ORDER = `
  INSERT INTO sales_closed_order (
    customer_name,
    dealer_name,
    end_customer_name,
    proposed_delivery_date,
    delivery_challan,
    payment_method,
    delivery_by,
    date,
    address,
    price_basis,
    delivery_schedule,
    payment_terms,
    transportation,
    warranty_period,
    status,
    quotation_id,
    total,
    gst
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;


// Update UPDATE_SALES_ORDER query to include total and gst fields
export const UPDATE_SALES_ORDER = `
  UPDATE sales_closed_order SET
    customer_name = ?,
    dealer_name = ?,
    end_customer_name = ?,
    proposed_delivery_date = ?,
    delivery_challan = ?,
    payment_method = ?,
    delivery_by = ?,
    date = ?,
    address = ?,
    price_basis = ?,
    delivery_schedule = ?,
    payment_terms = ?,
    transportation = ?,
    warranty_period = ?,
    gst = ?
  WHERE sales_closed_order_id = ?
`;

export const DELETE_SALES_ORDER = `
  DELETE FROM sales_closed_order WHERE sales_closed_order_id = ?
`;

export const CLOSE_SALES_ORDER = `
  UPDATE sales_closed_order SET status = 'closed' WHERE sales_closed_order_id = ?
`;


// Add new query to update just the GST rate
export const UPDATE_SALES_ORDER_GST = `
  UPDATE sales_closed_order
  SET gst = ?
  WHERE sales_closed_order_id = ?
`;

// Add new query to update the total based on sum of item amounts
export const UPDATE_SALES_ORDER_TOTAL = `
  UPDATE sales_closed_order
  SET total = (
    SELECT COALESCE(SUM(amount), 0)
    FROM sc_orders_list
    WHERE sales_order_id = ?
  )
  WHERE sales_closed_order_id = ?
`;

export const INSERT_QUALITY_ITEM = `
  INSERT INTO quality (
    item_master_id,
    item_type,
    item_name,
    item_code,
    hsn_code,
    model_no,
    specification
  ) VALUES (?, ?, ?, ?, ?, ?, ?)
`;

export const CHECK_QUALITY_ITEM_EXISTS = `
  SELECT COUNT(*) as count FROM quality 
  WHERE item_master_id = ?
`;

export const GET_ITEM_MASTER_BY_PRODUCT_NAME = `
  SELECT * FROM item_master 
  WHERE item_name = ? OR item_code = ?
  LIMIT 1
`;

export const INSERT_INSTALLATION_ITEM = `
  INSERT INTO installations (
    item_master_id,
    item_type,
    item_name,
    item_code,
    hsn_code,
    model_no,
    specification,
    installation_status
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`;

export const CHECK_INSTALLATION_ITEM_EXISTS = `
  SELECT COUNT(*) as count FROM installations 
  WHERE item_master_id = ?
`;
