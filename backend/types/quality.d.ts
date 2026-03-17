export interface QualityMaster {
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

export interface CreateQualityMasterDTO {
  item_master_id: number;
  parameters: Array<{
    parameter: string;
    value: string | null;
  }>;
}

export interface UpdateQualityMasterDTO {
  id: number;
  parameters?: Array<{
    id?: number; // Optional for existing parameters
    parameter: string;
    value: string | null;
  }>;
}

export interface UpdateQualityReportDTO {
  parameters: Array<{
    id?: number;              // Optional for new parameters
    parameter?: string;       // Required for new parameters
    value?: string | null;    // Optional for new parameters
    actual_value: string | null;
    chk_box: 'Yes' | 'No';
  }>;
}

export interface CompletedProductionItem {
  plan_id: number;
  bom_product_id: string;
  plan_name: string | null;
  production_completed: 'Yes' | 'No';
  bom_id: string;
  sales_order_id: number;
  customer_name: string | null;
  company_name: string | null;
  so_date: string | null;
  product_item_id: number;
  item_name: string | null;
  item_code: string | null;
  quality_id?: number;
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
  production_completed: 'Yes' | 'No';
}