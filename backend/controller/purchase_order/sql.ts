// Purchase Orders Queries
export const GET_ALL_PURCHASE_ORDERS = `
  SELECT po.*, pot.purchase_order_total as calculated_total
  FROM purchase_orders po
  LEFT JOIN purchase_orders_total pot ON po.po_id = pot.po_id
  ORDER BY po.po_id DESC
`;

export const GET_PURCHASE_ORDER_BY_ID = `
  SELECT po.*, pot.purchase_order_total as calculated_total
  FROM purchase_orders po
  LEFT JOIN purchase_orders_total pot ON po.po_id = pot.po_id
  WHERE po.po_id = ?
`;

// Update CREATE_PURCHASE_ORDER query to include gst and total fields
export const CREATE_PURCHASE_ORDER = `
  INSERT INTO purchase_orders (
    vendor_name, vendor_code, address, email_id, gstin, po_no,
    shipping_name, shipping_address, shipping_contact_no, shipping_email_id,
    price_basis, delivery_schedule, payment_terms, transportation, status,
    gst, total, purchase_order_total
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

// Update UPDATE_PURCHASE_ORDER query to include gst field
export const UPDATE_PURCHASE_ORDER = `
  UPDATE purchase_orders 
  SET vendor_name = ?, vendor_code = ?, address = ?, email_id = ?, gstin = ?,
      po_no = ?, shipping_name = ?, shipping_address = ?, shipping_contact_no = ?,
      shipping_email_id = ?, price_basis = ?, delivery_schedule = ?, payment_terms = ?,
      transportation = ?, status = ?, gst = ?
  WHERE po_id = ?
`;


export const DELETE_PURCHASE_ORDER = `DELETE FROM purchase_orders WHERE po_id = ?`;

export const UPDATE_PO_STATUS = `UPDATE purchase_orders SET status = ? WHERE po_id = ?`;

// Purchase Order Items Queries
export const GET_PO_ITEMS = `SELECT * FROM purchase_order_items_list WHERE po_id = ? ORDER BY item_id`;

export const GET_PO_ITEM_BY_ID = `SELECT * FROM purchase_order_items_list WHERE item_id = ? AND po_id = ?`;

// Update CREATE_PO_ITEM query to match the new schema (remove gst fields)
export const CREATE_PO_ITEM = `
  INSERT INTO purchase_order_items_list (
    po_id, item_name, description, material_code, hsn_code, batch_no, quantity, unit_price,
    used_quantity, is_fully_used
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'No')
`;

// Update UPDATE_PO_ITEM query to match the new schema (remove gst fields)
export const UPDATE_PO_ITEM = `
  UPDATE purchase_order_items_list 
  SET item_name = ?, description = ?, material_code = ?, hsn_code = ?, 
      batch_no = ?, quantity = ?, unit_price = ?
  WHERE item_id = ? AND po_id = ?
`;

// Purchase Order Item Usage Tracking Queries
export const GET_AVAILABLE_PO_ITEMS = `
  SELECT 
    poi.item_id,
    poi.po_id,
    poi.item_name,
    poi.description,
    poi.material_code,
    poi.hsn_code,
    poi.batch_no,
    poi.quantity as ordered_quantity,
    poi.unit_price,
    poi.total_per_item as sub_total,
    poi.used_quantity,
    poi.is_fully_used,
    (poi.quantity - COALESCE(poi.used_quantity, 0)) as available_quantity,
    CASE 
      WHEN poi.used_quantity > 0 THEN 'Unavailable'
      ELSE 'Available'
    END as status
  FROM purchase_order_items_list poi
  WHERE poi.po_id = ?
  ORDER BY poi.item_id
`;

export const UPDATE_PO_ITEM_USAGE = `
  UPDATE purchase_order_items_list 
  SET used_quantity = ?,
      is_fully_used = 'Yes'
  WHERE item_id = ? AND po_id = ?
`;

export const GET_PO_ITEM_USAGE_STATUS = `
  SELECT 
    item_id,
    po_id,
    item_name,
    material_code,
    batch_no,
    quantity as ordered_quantity,
    COALESCE(used_quantity, 0) as used_quantity,
    (quantity - COALESCE(used_quantity, 0)) as available_quantity,
    is_fully_used,
    CASE 
      WHEN is_fully_used = 'Yes' THEN 'Unavailable'
      WHEN (quantity - COALESCE(used_quantity, 0)) <= 0 THEN 'Unavailable'
      ELSE 'Available'
    END as status
  FROM purchase_order_items_list
  WHERE po_id = ?
  ORDER BY item_id
`;

export const DELETE_PO_ITEM = `DELETE FROM purchase_order_items_list WHERE item_id = ? AND po_id = ?`;

export const DELETE_ALL_PO_ITEMS = `DELETE FROM purchase_order_items_list WHERE po_id = ?`;

// Vendor Info Query
export const GET_VENDOR_INFO_BY_NAME = `
  SELECT vendor_id, name_of_company, contact_person_1_name, contact_person_1_email,
         CONCAT(COALESCE(address1, ''), ' ', COALESCE(address2, '')) as address,
         city, state, gst_no, email, payment_type
  FROM vendors 
  WHERE name_of_company = ? AND approval_status = 'Approved'
`;

export const GET_APPROVED_VENDORS = `
  SELECT vendor_id, name_of_company 
  FROM vendors 
  WHERE approval_status = 'Approved' 
  ORDER BY name_of_company
`;

// Update GET_PO_TOTAL_FROM_VIEW to use the 'total' field from purchase_orders table
export const GET_PO_TOTAL_FROM_VIEW = `
  SELECT 
    po.total,
    po.grand_total,
    po.gst,
    COALESCE(pot.purchase_order_total, 0) as calculated_total
  FROM purchase_orders po
  LEFT JOIN purchase_orders_total pot ON po.po_id = pot.po_id
  WHERE po.po_id = ?
`;

// Check if PO number exists
export const CHECK_PO_NUMBER_EXISTS = `
  SELECT COUNT(*) as count 
  FROM purchase_orders 
  WHERE po_no = ? AND po_id != ?
`;

// Add this query to your sql.ts file
export const GET_INVENTORY_TYPE_ID = `
  SELECT id FROM inventory_types WHERE name = 'Inward' LIMIT 1
`;

// Add query to calculate and update the total based on items
export const UPDATE_PO_TOTAL = `
  UPDATE purchase_orders po
  LEFT JOIN purchase_orders_total pot ON po.po_id = pot.po_id
  SET 
    po.total = COALESCE(pot.purchase_order_total, 0),
    po.purchase_order_total = COALESCE(pot.purchase_order_total, 0)
  WHERE po.po_id = ?
`;
// Add query to update just the GST rate
export const UPDATE_PO_GST = `
  UPDATE purchase_orders
  SET gst = ?
  WHERE po_id = ?
`;

// Add query to check if all GRNs for a PO are approved
export const CHECK_ALL_GRNS_APPROVED = `
  SELECT 
    p.po_id, 
    p.po_no, 
    COUNT(g.id) AS total_grns,
    SUM(CASE WHEN g.approve_grn = 'yes' THEN 1 ELSE 0 END) AS approved_grns
  FROM 
    purchase_orders p
  LEFT JOIN 
    grn g ON p.po_no = g.purchase_order_no
  WHERE 
    p.po_id = ?
  GROUP BY 
    p.po_id, p.po_no
`;