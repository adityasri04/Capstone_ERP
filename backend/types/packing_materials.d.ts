export interface packing_materials {
  id?: number;
  item_type?: string;
  name: string;
  purchase_rate?: number;
  mrp?: number;
  gst?: number;
  discount?: number;
  unit_of_measurement?: string;
  minimum_alert_level?: number;
  category?: 'A' | 'B' | 'C';
  conversion?: string;
} 