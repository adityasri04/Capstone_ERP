export interface item_master {
  item_id?: number;
  item_type: number;
  item_group?: string;
  item_code?: string;
  item_name: string;
  short_name?: string;
  item_category?: string;
  purchase_rate?: number;
  mrp?: number;
  gst?: number;
  discount?: number;
  price?: number;
  unit_of_measurement?: string;
  pack_size?: string;
  minimum_alert_level?: number;
  conversion?: string;
  hsn_code?: string;
  default_vendor?: number;
  shelf_life?: string;
  sub_assembly_type?: string;
  bom_available?: 'Yes' | 'No';
  parent_product?: string;
  stage_description?: string;
  process_pending?: string;
  in_stock_but_unused?: 'Yes' | 'No';
  batch_controlled?: 'Yes' | 'No';
  quality_check_required?: 'Yes' | 'No';
} 