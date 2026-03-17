export interface Customer {
  customer_id?: number;
  customer_code?: string;
  name: string;
  address?: string;
  city?: string;
  state?: string;
  pin_code?: string;
  gst_no?: string;
  contact_number?: string;
  whatsapp_number?: string; 
  email?: string;
  pan_no?: string;
  total_invoice_amount?: number;
  closed_order_count?: number;
  customer_type?: 'customer' | 'dealer'; // Default is 'customer'
}
