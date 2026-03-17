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
  customer_type?: 'customer' | 'dealer'; 
  contacts?: {
    name?: string;
    email?: string;
    contact_number?: string;
    designation?: string;
    is_primary?: boolean;
  }[];
}
