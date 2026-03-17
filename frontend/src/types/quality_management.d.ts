export interface QualityMaster {
  salesOrderId: any;
  id: number;
  item_master_id: number;
  item_type: string | null;
  item_name: string | null;
  item_code: string | null;
  hsn_code: string | null;
  model_no: string | null;
  specification: string | null;
  created_at: string;
  updated_at: string;
  so_date: string | null;
  completed_items_count?: number;
  parameters?: QualityParameter[];
}

export interface QualityParameter {
  id: number;
  quality_id: number;
  parameter: string;
  value: string | null;
  actual_value: string | null;
  chk_box: 'Yes' | 'No';
  created_at: string;
  updated_at: string;
}

export interface ItemMaster {
  item_id: number;
  item_name: string | null;
  item_code: string | null;
  hsn_code: string | null;
  model_no: string | null;
  specification: string | null;
}

export interface SalesOrderWithCompletedItems {
  sales_order_id: number;
  customer_name: string;
  so_date: string | null;
  completed_items_count: number;
}

export interface CompletedItem {
  bom_product_id: string;
  product_item_id: number;
  item_name: string | null;
  item_code: string | null;
  quality_id?: number;
  has_quality_check: boolean;
}