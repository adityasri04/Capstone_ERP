export interface semi_furnished_goods {
  id?: number;
  item_code: string;
  item_name: string;
  stage_of_completion?: string;
  uom?: string;
  process_pending?: string;
  is_stock_item?: 'Yes' | 'No';
  batch_controlled?: 'Yes' | 'No';
  quality_check_required?: boolean;
  category?: 'A' | 'B' | 'C';
} 