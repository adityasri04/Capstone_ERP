export interface PackingMaterial {
     id?: number;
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