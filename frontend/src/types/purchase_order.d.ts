export interface PurchaseOrder {
  company_address: string | undefined;
  total_amount: ReactNode;
  gst_rate: number;
  gst_amount: ReactNode;
  subtotal: any;
  taxable_total: any;
  shipping_gstin: any;
  vendor_gstin: ReactNode;
  date: string;
  vendor_email: any;
  vendor_email: ReactNode;
  vendor_phone: ReactNode;
  vendor_address: any;
  items_list: any[];
  items: any[];
  po_items: any[];
  PO_total_with_gst: string;
  id: number;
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
  grand_total: string;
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
  total: number;
}

export interface CreatePurchaseOrderData {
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
  gst?: string; // Changed to optional to match the form input
  items?: CreatePurchaseOrderItemData[];
}

export interface CreatePurchaseOrderItemData {
  item_name: string; // Added field
  description?: string;
  material_code?: string;
  hsn_code?: string;
  batch_no?: string; // Added field
  quantity: number;
  unit_price: number;
  sub_total?: number;
  taxable_total?: number;
}

export interface UpdatePurchaseOrderData extends Partial<CreatePurchaseOrderData> {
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