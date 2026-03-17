export interface Item {
  id: number;
  item_code: string;
  name: string;
  rate: number;
  item_category: string;
  moq: number;
  uom: string;
  item_quality: 'Good' | 'Average' | 'Bad';
  date_of_purchase?: string; // Optional for items that haven't been purchased yet
  vendor_id: number;
}

// Represents the data coming from the frontend form to add a new item
export interface ItemFormData {
  item_code: string;
  moq: number;
  item_quality: 'Good' | 'Average' | 'Bad';
  date_of_purchase?: string;
}