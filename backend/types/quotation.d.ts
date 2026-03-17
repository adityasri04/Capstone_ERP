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
  quotation_id?: string; // Can be string or number from the database
  enquiry_id?: number;
  customer_name: string;
  dealer_name?: string;
  end_customer_name?: string;
  quotation_date: string; // Dates are typically handled as strings
  validity?: string;
  status: 'accepted' | 'rejected' | 'on-hold';
  contact_number?: string;
  address?: string;
  email_id?: string;
  reference?: string;
  delivery_schedule?: string;
  payment_terms?: string;
  transportation?: string;
  warranty_period?: string;
  items?: QuotationItem[]; // An array of items associated with the quotation
}
