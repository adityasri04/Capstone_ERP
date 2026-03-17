export interface RawMaterial {
     id?: number;
     item_code: string;
     item_master_id: string;
     item_id: string;
     item_name: string;
     moq: string;
     item_quality: string;
     name: string;
     item_type?: string;
     purchase_rate?: number;
     mrp?: number;
     gst?: number;
     discount?: number;
     unit_of_measurement?: string;
     minimum_alert_level?: number;
     category?: 'A' | 'B' | 'C';
}