// frontend/src/types/crm_enquiry.d.ts

export interface EnquiryItem {
  item_id?: number;
  enquiry_id: number;
  item_description: string;
  quantity?: number;
  hsn_code?: string;
  model_no?: string;
  specification?: string;
}

export interface Enquiry {
  enquiry_id?: string; // Can be string or number depending on your data
  enquiry_status?: 'new' | 'contacted' | 'closed' | "New" | "Contacted" | "Closed";
  customer_name?: string;
  dealer_name?: string;
  end_customer_name?: string;
  company_name?: string;
  contact_number?: string;
  email_id?: string; // Corrected from 'email'
  address?: string;
  items?: EnquiryItem[]; // This line was missing
}
