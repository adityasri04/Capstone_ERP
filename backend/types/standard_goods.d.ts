export interface standard_goods {
  id?: number;
  item_code: string;
  item_name: string;
  item_category?: string;
  item_group?: string;
  hsn_sac_code?: string;
  price?: number;
  default_vendor?: string;
  category?: 'A' | 'B' | 'C';
} 