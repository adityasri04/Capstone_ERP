export interface WorkOrder {
  wo_id: number;
  contractor_id: string;
  contractor_name: string;
  address?: string;
  email?: string;
  gstin?: string;
  wo_number: string;
  wo_date: string;
  sales_order_number?: string;
  price_basis?: string;
  start_date?: string;
  end_date?: string;
  plan_id?: string;
  delivery_schedule?: string;
  payment_terms?: string;
  transportation?: string;
  status: 'Open' | 'Close';
  shipping_name?: string;
  shipping_address?: string;
  shipping_contact_no?: string;
  shipping_email?: string;
  gst: number;
  total: number;
  grand_total: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreateWorkOrderData {
  contractor_id: string;
  contractor_name: string;
  address?: string;
  email?: string;
  gstin?: string;
  wo_number: string;
  wo_date: string;
  sales_order_number?: string;
  price_basis?: string;
  start_date?: string;
  end_date?: string;
  plan_id?: string;
  delivery_schedule?: string;
  payment_terms?: string;
  transportation?: string;
  status?: 'Open' | 'Close';
  shipping_name?: string;
  shipping_address?: string;
  shipping_contact_no?: string;
  shipping_email?: string;
  gst?: number;
}

export interface UpdateWorkOrderData extends Partial<CreateWorkOrderData> {
  status?: 'Open' | 'Close';
}

export interface WorkOrderService {
  service_id: number;
  service_code: string;
  service_name: string;
  qty: number;
  unit_price: number;
  total_price: number;
  wo_number: string;
  created_at?: string;
}

export interface CreateWorkOrderServiceData {
  service_code: string;
  service_name: string;
  qty: number;
  unit_price: number;
  wo_number: string;
}

export interface UpdateWorkOrderServiceData {
  service_code?: string;
  service_name?: string;
  qty?: number;
  unit_price?: number;
}

export interface WorkOrderGRN {
  grn_id: string;
  wo_id: number;
  wo_number: string;
  grn_number: string;
  grn_date: string;
  remarks?: string;
  status: 'Accepted' | 'Rejected';
  created_at?: string;
  items?: WorkOrderGRNItem[];
}

export interface CreateWorkOrderGRNData {
  items: CreateWorkOrderGRNItemData[];
  wo_id: number;
  wo_number: string;
  grn_number?: string;
  grn_date: string;
  remarks?: string;
  status?: 'Accepted' | 'Rejected';
}

export interface UpdateWorkOrderGRNData {
  item_id?: number;
  grn_date?: string;
  remarks?: string;
  status?: 'Accepted' | 'Rejected';
  items?: UpdateWorkOrderGRNItemData[];
}

export interface WorkOrderGRNItem {
  item_id: number;
  grn_id: string;
  item_name: string;
  ordered_qty?: number;
  received_qty?: number;
  accepted_qty?: number;
}

export interface CreateWorkOrderGRNItemData {
  grn_id: string;
  item_name: string;
  ordered_qty?: number;
  received_qty?: number;
  accepted_qty?: number;
}

export interface UpdateWorkOrderGRNItemData {
  item_id: number;
  item_name?: string;
  ordered_qty?: number;
  received_qty?: number;
  accepted_qty?: number;
}