export interface sub_assembly_goods {
  id?: number;
  item_code: string;
  item_name: string;
  sub_assembly_type?: 'Mechanical' | 'Electrical' | 'Hydraulic' | 'Structural';
  uom?: string;
  bom_available?: 'Yes' | 'No';
  parent_product?: string;
  category?: 'A' | 'B' | 'C';
} 