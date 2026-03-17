export interface Service {
  service_id: number;
  id?: string | number; // For compatibility with the table
  code?: string;
  service_code: string;
  name?: string;
  service_name: string;
  qty: number;
  quantity?: number; // For compatibility with the table
  unit_price: number;
  total_price: number;
  wo_number: string;
  created_at?: string;
}