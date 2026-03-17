
export interface WorkorderFormValues {
    contractorName: string;
    contractorId: string;
    address: string;
    email: string;
    gstin: string;
    woNumber: string;
    deliverySchedule: string;
    paymentTerms: string;
    transportation: string;
    status: 'Open' | 'Close';
    shippingDetails: ShippingDetails;
    itemDetails: Array<{
        itemId: string;
        itemName: string;
        materialCode: string;
        hsnCode: string;
        batchNo: string;
        quantity: number;
        unitPrice: number;
        totalPerItem: number;
    }>;
}
// Type for workorder item used in table columns
export interface WorkorderItem {
    item_id: string;
    item_name: string;
    batch_no: string;
    material_code: string;
    hsn_code: string;
    quantity: number;
    unit_price: number;
    total_per_item: number;
}
export interface WorkOrder {
    wo_id: string;
    contractor_name: string;
    contractor_id: string;
    address: string;
    email: string;
    gstin: string;
    wo_number: string;
    wo_date: string;
    sales_order_number: string;
    price_basis: string;
    start_date: string;
    end_date: string;
    job_id: string;
    delivery_schedule: string;
    payment_terms: string;
    transportation: string;
    status: 'Open' | 'Close';
    shipping_name: string;
    shipping_address: string;
    shipping_contact_no: string;
    shipping_email: string;
    created_at: string;
    updated_at: string;
}

export interface WorkOrderDetails {
    stage: string;
    productionParameter: string;
    outsourcingDetails: string;
    itemDetails: ItemDetail[];
    productName: string;
    productId: string;
    pricePerUOM: number;
    uom: string;
    totalPerItem: number;
    subTotal: number;
    taxableTotal: number;
    gst: number;
    total: number;
}

export interface ItemDetail {
    itemId: string;
    qualityValues: string;
}

export interface ShippingDetails {
    name: string;
    address: string;
    contactNo: string;
    email: string;
}
