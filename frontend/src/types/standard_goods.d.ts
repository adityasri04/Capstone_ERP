export interface StandardGoods {
  id: string | number;
  item_id?: number;
  item_code: string;
  item_name: string;
  item_category?: string;
  item_group?: string;
  hsn_sac_code?: string;
  price?: string | number;
  default_vendor?: string | number; // This will now contain the vendor count
  category?: 'A' | 'B' | 'C';
  purchase_rate?: number;
  mrp?: number;
  gst?: number;
  discount?: number;
  unit_of_measurement?: string;
  pack_size?: string;
  minimum_alert_level?: number;
  conversion?: string;
  shelf_life?: string;
  sub_assembly_type?: string;
  bom_available?: 'Yes' | 'No';
  parent_product?: string;
  stage_description?: string;
  process_pending?: string;
  in_stock_but_unused?: 'Yes' | 'No';
  batch_controlled?: 'Yes' | 'No';
  quality_check_required?: 'Yes' | 'No';
  vendor_count?: number;
  vendor_names?: string;
}
