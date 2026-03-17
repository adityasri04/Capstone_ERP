export interface ClosedOrder {
  sales_order_id: string;
  customer_name: string;
  proposed_delivery_date: string; // Format: YYYY-MM-DD
  delivery_challan: string;
  payment_method: string;
  delivery_by: string;
  date: string; // Format: YYYY-MM-DD
  address: string;
  expected_delivery_date: string; 

  price_basis: string;
  delivery_schedule: string;
  payment_terms: string;
  transportation: string;
  warranty_period: string;
}

export interface ClosedOrderItem {
  id: string;
  hsn_code: string;
  product_name: string;
  batch_no: string;
  quantity: string;
  mrp: string;
  rate: string;
  sgst: string;
  cgst: string;
  igst: string;
  total_gst: string;
  amount: string;
}
