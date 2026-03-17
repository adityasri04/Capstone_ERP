export interface inward_stock {
  id?: number;
  item_code: string;
  name: string;
  purchase_rate?: number;
  mrp?: number;
  gst?: number;
  discount?: number;
  unit_of_measurement?: string;
  quantity: number;
  supplier_name?: string;
  inward_date: string; // ISO date string
  inward_location?: string;
  supplier_batch_no?: string;
  self_batch_no?: string;
  conversion?: string;
  inventory_type_id: number;
} 