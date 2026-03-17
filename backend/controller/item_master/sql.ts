// Item Master SQL Queries

// Get items by type with vendor information
export const GET_ITEMS_BY_TYPE = `
  SELECT 
    im.*,
    COUNT(DISTINCT i.vendor_id) as vendor_count,
    GROUP_CONCAT(DISTINCT v.name_of_company) as vendor_names
  FROM item_master im
  LEFT JOIN item i ON im.item_code = i.item_code
  LEFT JOIN vendors v ON i.vendor_id = v.vendor_id
  WHERE im.item_type = ?
  GROUP BY im.item_id
  ORDER BY im.item_id DESC
`;

// Get item by ID
export const GET_ITEM_BY_ID = `
  SELECT * FROM item_master WHERE item_id = ?
`;

// Get item type for dependency checking
export const GET_ITEM_TYPE = `
  SELECT item_type FROM item_master WHERE item_id = ?
`;
