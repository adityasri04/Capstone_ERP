export interface MRP {
  product_item_id: any;
  id: string;
  item_name: string;
  quantity: number;
  available_quantity: number;
  shortage_stock: number;
  status: "pending" | "allocated";
}

export interface MRPBA {
  ba_id: string;
  batch_id: string;
  available_quantity: string;
  allocated_quantity: string;
  remaining_quantity: string;
}
