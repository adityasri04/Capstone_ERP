export interface GRN {
  id: string;
  grn_no: string;
  grn_date: string; // ISO date string
  purchase_order_no: string;
  supplier_name: string;
  items: GRNItem[];
  transporter_name: string;
   approve_grn: string;
}

export interface GRNItem {
  item_id: string;
  item_name: string;
  material_code: string;
  batch_no: string;
  total_per_item: number;
  quantity: number;
  quantity_received: number;
  unit_price: number;
  total_amount: number;
}