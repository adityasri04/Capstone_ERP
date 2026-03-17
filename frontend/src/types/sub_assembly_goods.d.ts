export interface SubAssemblyGoods {
  item_id: string;
  id: string;
  item_code: string;
  item_name: string;
  sub_assembly_type: "Mechanical" | "Electrical" | "Hydraulic" | "Structural";
  uom: string; // typically "Nos"
  bom_available?: "Yes" | "No"; // true = Yes, false = No
  parent_product?: string; // Finished goods this is used in
  category?: "A" | "B" | "C";
}