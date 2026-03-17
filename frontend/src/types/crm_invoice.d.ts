export interface InvoiceItem {
  id: any;
  description: string;
  quantity: number;
  hsnCode: string;
  rate: number;
  totalAmount: number;
}

export interface ManufacturingInvoice {
  type: "manufacturing";
  id: string;
  customerName: string;
  address: string;
  customerGstin: string;
  orderDetails: string;
  invoiceNo: string;
  date: string;
  dueDate: string;
  status: string;
  reverseCharge: boolean;
  invoice_total: number;
  eway_no?: string;
  itemDetails: InvoiceItem[];
  totalInvoiceAmount: number;

  // Transport details
  transportName: string;
  vehicleRegistrationNo: string;
  dateOfSupply: string;
  placeOfSupply: string;
}

export interface ServiceInvoice {
  type: "service";
  id: string;
  customerName: string;
  address: string;
  customerGstin: string;
  orderDetails: string;
  invoiceNo: string;
  date: string;
  dueDate: string;
  reverseCharge: boolean;
  invoice_total: number;
  eway_no?: string;
  status: string;
  itemDetails: InvoiceItem[];
  totalInvoiceAmount: number;

  // Service-specific details
  siteEngineerName: string;
  siteVisitDay: string;
}

export interface TradingInvoice {
  type: "trading";
  id: string;
  customerName: string;
  billingAddress: string;
  shippingAddress: string;
  customerGstin: string;
  orderDetails: string;
  invoiceNo: string;
  date: string;
  dueDate: string;
  reverseCharge: boolean;
  invoice_total: number;
  eway_no?: string;
  status: string;
  itemDetails: InvoiceItem[];
  totalInvoiceAmount: number;

  // Transport details
  transportName: string;
  vehicleRegistrationNo: string;
  dateOfSupply: string;
  placeOfSupply: string;
}

export type Invoice = ManufacturingInvoice | ServiceInvoice | TradingInvoice;

