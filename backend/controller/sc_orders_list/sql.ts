// SC Orders List SQL Queries

// Get items by sales order ID
export const GET_ITEMS_BY_SALES_ORDER_ID = `
  SELECT * FROM sc_orders_list 
  WHERE sales_order_id = ? 
  ORDER BY sr_no
`;

// Get item by ID
export const GET_ITEM_BY_ID = `
  SELECT * FROM sc_orders_list WHERE id = ?
`;

// Get next serial number for a sales order
export const GET_NEXT_SR_NO = `
  SELECT COALESCE(MAX(sr_no), 0) + 1 as next_sr_no 
  FROM sc_orders_list 
  WHERE sales_order_id = ?
`;

// Delete item by ID
export const DELETE_ITEM = `
  DELETE FROM sc_orders_list WHERE id = ?
`;

// Get all items ordered by sales order and serial number
export const GET_ALL_ITEMS = `
  SELECT * FROM sc_orders_list 
  ORDER BY sales_order_id, sr_no
`;
