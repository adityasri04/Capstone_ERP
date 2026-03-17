export interface GetInventoryItem {
    id: string;
    type_id: number;
    type_name: string;
    sub_type_id: number;
    sub_type_name: string;
    item_code: string;
    item_name: string;
    short_name?: string;
    stock_type?: string;
    uom?: string;
    material_type?: string;
    quantity?: number;
    inward_date?: string; 
    inward_location_id?: string;
    inward_location?: string;
    supplier_id?: string;
    supplier_name?: string;
    supplier_batch_no?: string;
    self_batch_no?: string;
    mrp_per_kg?: number;
    gst?: number;
    discount?: number;
    purchase_value?: number;
}

export interface NewInventoryItem {
    id: string;
    item_id: string;
    type_id: string;
    quantity: string;
    inward_date: string;
    inward_location_id: string;
    supplier_id: string;
    supplier_batch_no: string;
    self_batch_no: string;
    mrp_per_kg: string;
    gst: string;
    discount: string;
    purchase_value: string;
    mfg_date: string;
    exp_date: string;
    reason: string;
    batch_id: string;
    customer_id: string;
    note: string;
}
