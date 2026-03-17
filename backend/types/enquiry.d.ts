// backend/types/enquiry.d.ts

export interface Enquiry {
  enquiry_id?: number;
  customer_name: string;
  dealer_name?: string;
  end_customer_name?: string;
  company_name?: string;
  contact_number?: string;
  email_id?: string;
  address?: string;
  enquiry_status?: 'new' | 'closed' | 'contacted';
}

export interface EnquiryItem {
  item_id?: number;
  enquiry_id: number;
  item_description: string;
  quantity?: number;
  hsn_code?: string;
  model_no?: string;
  specification?: string;
}
