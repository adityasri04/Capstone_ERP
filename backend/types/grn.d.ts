// filepath: /home/sanket/Sanket/internship/Inew Tech/runestone/backend/types/grn.d.ts

export interface GRN {
    id: number;
    grn_no: string;
    grn_date: Date;
    purchase_order_no: string;
    supplier_name: string;
    items: GRNItem[];
    transporter_name: string;
    approve_grn?: string; // 'yes' or 'no'
    inventory_id: string;
}

export interface GRNItem {
    item_id: string;
    quantity_received: number;
    unit_price: number;
    total_amount: number;
    material_code: string;
    item_name: string;
    batch_no: string;
    expiry_date: string;
    item_type: string;
}