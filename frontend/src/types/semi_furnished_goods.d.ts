export interface SemiFurnishedGoods {
  id: string;
  item_code: string;
  item_name: string;
  stage_of_completion?: string; // e.g., Welded, Assembled, Untested
  uom?: string; // Unit of Measure
  process_pending?: string; // e.g., Painting, Testing
  is_stock_item?: "Yes" | "No"; // Whether tracked in inventory
  batch_controlled?: "Yes" | "No"; // Whether tracked by batch/lot
  quality_check_required?: boolean; // QC needed before use
  category?: "A" | "B" | "C"; // Inventory classification
}
