export interface PurchaseOrder {
  po_id: number;
  vendor_name: string;
  vendor_code?: string;
  address?: string;
  email_id?: string;
  gstin?: string;
  po_no?: string;
  shipping_name?: string;
  shipping_address?: string;
  shipping_contact_no?: string;
  shipping_email_id?: string;
  price_basis?: string;
  delivery_schedule?: string;
  payment_terms?: string;
  transportation?: string;
  status: 'Open' | 'Close';
  purchase_order_total: number;
  gst: string;
}

export interface PurchaseOrderItem {
  item_id: number;
  po_id: number;
  item_name: string; // Added field
  description?: string;
  material_code?: string;
  hsn_code?: string;
  batch_no?: string; // Added field
  quantity: number;
  unit_price: number;
  total_per_item: number;
  sub_total?: number;
  taxable_total?: number;
  gst?: number;
  total: number;
}

export interface CreatePurchaseOrderData {
  [x: string]: any;
  vendor_name: string;
  po_no?: string;
  shipping_name?: string;
  shipping_address?: string;
  shipping_contact_no?: string;
  shipping_email_id?: string;
  price_basis?: string;
  delivery_schedule?: string;
  payment_terms?: string;
  transportation?: string;
  items?: CreatePurchaseOrderItemData[];
  gst?: number; // Changed to optional to match the form input
}

export interface CreatePurchaseOrderItemData {
  item_id?: number; 
  item_name: string; // Added field
  description?: string;
  material_code?: string;
  hsn_code?: string;
  batch_no?: string; // Added field
  quantity: number;
  unit_price: number;
  sub_total?: number;
  taxable_total?: number;
  gst?: number;
}

export interface UpdatePurchaseOrderData extends Partial<CreatePurchaseOrderData> {
  gst?: number;
  status?: 'Open' | 'Close';
}

export interface VendorInfo {
  vendor_id: number;
  name_of_company: string;
  contact_person_1_name?: string;
  contact_person_1_email?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  gst_no?: string;
  email?: string;
  payment_type?: string;
}

export interface PurchaseOrderTotal {
  po_id: number;
  po_no: string;
  purchase_order_total: number;
}