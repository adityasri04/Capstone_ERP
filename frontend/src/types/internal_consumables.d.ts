export interface InternalConsumables {
  id: string;
  item_code: string;
  item_name: string;
  item_category?: string;
  item_group?: string;
  hsn_code?: string;
  price?: number;
  default_vendor?: string | number;
  shelf_life?: string; // e.g., "6 months", "1 year", etc.
}