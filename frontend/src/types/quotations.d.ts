export interface Quotation {
  quotation_id: number;
  quotation_no: string;
  issue_date: string; // Dates are typically strings in JSON
  validity: string;
  vendor_id: number;
  address: string;
  city: string;
  pin: string;
  item_name: string;
  quantity: number;
  total?: number;
  gst?: number;
  final_total?: number;
  status: 'Pending' | 'Approved' | 'Rejected';
}

