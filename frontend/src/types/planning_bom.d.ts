export interface BOM {
  bom_id: string;
  id: string;
  sales_id: string;
  customer_name: string;
  company_name: string;
  date: string;
  name: string;
}

export interface BOMItem {
  rm_pm_item_id: any;
  item_id: string;
  type: string;
  name: string;
  quantity?: number;
  sales_order_item_id?: number;
  product_item_id?: number;
}

export interface BOMProduct {
  bom_product_id: string;
  bom_id: string;
  sales_order_item_id: number;
  product_item_id: number;
  quantity: number;
  product_name?: string;
  item_name?: string;
  so_quantity?: number;
}