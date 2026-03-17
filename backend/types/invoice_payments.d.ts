export interface Invoice {
  id: number;
  invoice_type: 'MANUFACTURING' | 'TRADING' | 'SERVICE';
  sub_status?: 'TAX' | 'PROFORMA' | null;
  customer_name: string;
  dealer_name?: string;
  end_customer_name?: string;
  customer_address: string;
  customer_gstin?: string | null;
  order_details?: string | null;
  invoice_no: string;
  invoice_date: Date;
  due_date?: Date;
  reverse_charge?: boolean;
  transport_name?: string | null;
  vehicle_registration_no?: string | null;
  date_of_supply?: Date;
  place_of_supply?: string | null;
  site_engineer_name?: string | null;
  site_engineer_visit_date?: Date;
  total: number;
  pf: number;
  cgst: number;
  sgst: number;
  igst: number;
  pf_total: number;
  invoice_total: number;
  sales_closed_order_id?: number | null;
  eway_no?: string | null;
  payment_status?: 'PAID' | 'PAID_LATE' | 'PARTIALLY_PAID' | 'OVERDUE' | null;
  created_at: string;
  updated_at: string;
  total_paid?: number;
  balance_due?: number;
  payment_count?: number;
  items?: InvoiceItem[];
  payments?: InvoicePayment[];
}

export interface InvoiceItem {
  id: number;
  invoice_id: number;
  item_name: string;
  hsn_code?: string | null;
  quantity: number;
  unit?: string | null;
  rate: number;
  amount: number;
}

export interface InvoicePayment {
  id: number;
  invoice_id: number;
  payment_received: number;
  received_date: Date;
  transaction_id?: string | null;
  payment_method?: string | null;
  created_at: string;
  updated_at: string;
}

// DTOs

export interface CreateInvoiceDTO {
  invoice_type: 'MANUFACTURING' | 'TRADING' | 'SERVICE';
  sub_status?: 'TAX' | 'PROFORMA' | null;
  customer_name: string;
  dealer_name?: string;
  end_customer_name?: string;
  customer_address: string;
  customer_gstin?: string | null;
  order_details?: string | null;
  invoice_no: string;
  invoice_date: Date;
  due_date?: Date;
  reverse_charge?: boolean;
  transport_name?: string | null;
  vehicle_registration_no?: string | null;
  date_of_supply?: Date;
  place_of_supply?: string | null;
  site_engineer_name?: string | null;
  site_engineer_visit_date?: Date ;
  total?: number;
  pf?: number;
  cgst?: number;
  sgst?: number;
  igst?: number;
  sales_closed_order_id?: number | null;
  eway_no?: string | null;
  payment_status?: 'PAID' | 'PAID_LATE' | 'PARTIALLY_PAID' | 'OVERDUE' | null;
  items?: CreateInvoiceItemDTO[];
  payment?: CreatePaymentDTO;
}

export interface UpdateInvoiceDTO {
  invoice_type: 'MANUFACTURING' | 'TRADING' | 'SERVICE';
  sub_status?: 'TAX' | 'PROFORMA' | null;
  customer_name: string;
  dealer_name?: string;
  end_customer_name?: string;
  customer_address: string;
  customer_gstin?: string | null;
  order_details?: string | null;
  invoice_no: string;
  invoice_date: Date;
  due_date?: Date;
  reverse_charge?: boolean;
  transport_name?: string | null;
  vehicle_registration_no?: string | null;
  date_of_supply?: Date;
  place_of_supply?: string | null;
  site_engineer_name?: string | null;
  site_engineer_visit_date?: Date;
  pf?: number;
  cgst?: number;
  sgst?: number;
  igst?: number;
  eway_no?: string | null;
  payment_status?: 'PAID' | 'PAID_LATE' | 'PARTIALLY_PAID' | 'OVERDUE' | null;
  items?: CreateInvoiceItemDTO[];
}

export interface CreateInvoiceItemDTO {
  invoice_id: number;
  item_name: string;
  hsn_code?: string | null;
  quantity: number;
  unit?: string | null;
  rate: number;
}

export interface UpdateInvoiceItemDTO {
  item_name: string;
  hsn_code?: string | null;
  quantity: number;
  unit?: string | null;
  rate: number;
}

export interface CreatePaymentDTO {
  invoice_id: number;
  payment_received: number;
  received_date: Date;
  transaction_id?: string | null;
  payment_method?: string | null;
}

export interface UpdatePaymentDTO {
  payment_received: number;
  received_date: Date;
  transaction_id?: string | null;
  payment_method?: string | null;
}