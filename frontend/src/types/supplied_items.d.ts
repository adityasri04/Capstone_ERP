export interface SuppliedItem {
  item_code: string;
  name: string;
  rate: number;
  item_category: 'A' | 'B' | 'C';
  moq: string;
  uom: string;
  item_quality: string;
  date_of_purchase: string; // Use ISO format: YYYY-MM-DD
}
