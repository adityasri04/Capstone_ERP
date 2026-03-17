export interface InventoryStockRawMaterial {
     material_type: string;
     name: string;
     id: string;
     code: string;
     type_id: number;
     type_name: string;
     sub_type_id: number;
     sub_type_name: string;
     item_code: string;
     item_name: string;
     short_name?: string;
     stock_type?: string;
     uom?: string;
     quantity?: number;
     gross_amount?: number;
     inward_date?: string;
     inward_location_id?: string;
     inward_location?: string;
     supplier_id?: string;
     supplier_name?: string;
     supplier_batch_no?: string;
     self_batch_no?: string;
     mrp_per_kg?: number;
     mrp?: number;
     gst?: number;
     discount?: number;
     purchase_value?: number;
     purchase_rate?: number;
     unit_of_measurement?: string;
     // Item master fields
     master_item_name?: string;
     item_category?: string;
     pack_size?: string;
     minimum_alert_level?: number;
     hsn_code?: string;
     shelf_life?: string;
     sub_assembly_type?: string;
     bom_available?: string;
     parent_product?: string;
     stage_description?: string;
     process_pending?: string;
     in_stock_but_unused?: string;
     batch_controlled?: string;
     quality_check_required?: string;
     // Inventory fields
     inventory_type_id?: number;
     item_type_id?: number;
     // Used inventory fields
     total_inward?: number;
     total_used?: number;
     available?: number;
     // Backend API response fields (from inventory endpoints)
     Name?: string;
     Quantity?: string | number;
     "Batch No."?: string;
     Location?: string;
     "Entry Date"?: string;
     Supplier?: string;
     // Used inventory fields from backend
     "Qty Used"?: string | number;
     "Qty Remaining For -"?: string | number;
     [key: string]: any; // Allow any additional properties from backend
}

