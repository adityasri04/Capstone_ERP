export interface PackedGoods {
    item_id?: number;
    id?: number;
    item_type?: string;
    name: string;
    short_name?: string;
    purchase_rate?: number;
    mrp?: number;
    gst?: number;
    discount?: number;
    pack_size_id?: number;
    unit_of_measurement?: string;
    minimum_alert_level?: number;
    conversion?: string;
    category?: 'A' | 'B' | 'C';

     pack_size?: {
        id: string;
        size_description: string;
        uom: string;
    };
}