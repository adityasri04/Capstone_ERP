export const GET_ALL_CLOSED_ORDERS = `
  SELECT * FROM sales_closed_order WHERE status = 'closed' ORDER BY sales_closed_order_id DESC
`;

export const GET_CLOSED_ORDER_BY_ID = `
  SELECT * FROM sales_closed_order WHERE sales_closed_order_id = ? AND status = 'closed'
`;


