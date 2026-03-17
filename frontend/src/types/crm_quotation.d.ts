// frontend/src/types/quotations.d.ts

// Defines the structure for a single item within a quotation
export interface QuotationItem {
  item_id?: number;
  quotation_id: number;
  item_description: string;
  quantity?: number;
  hsn_code?: string;
  rate?: number;
  total_amount?: number;
}

// Defines the main structure for a quotation
export interface Quotation {
  quotation_id?: string; // This MUST be a string
  enquiry_id?: number;
  customer_name: string;
  dealer_name?: string;
  end_customer_name?: string;
  quotation_date: string; 
  validity?: string;
  status: 'accepted' | 'rejected' | 'on-hold' | 'Accepted' | 'Rejected' | 'On Hold';
  contact_number?: string;
  address?: string;
  email_id?: string;
  reference?: string;
  delivery_schedule?: string;
  payment_terms?: string;
  transportation?: string;
  warranty_period?: string;
  total?: number;
  gst?: number;
  grand_total?: number;
  items?: QuotationItem[];
}
