// Inventory SQL Queries

// Get inventory with optional filters
export const GET_INVENTORY = `
  SELECT * FROM inventory
  WHERE (? IS NULL OR item_type_id = ?)
    AND (? IS NULL OR inventory_type_id = ?)
`;

// Get batches for a specific item
export const GET_BATCHES_FOR_ITEM = `
  SELECT DISTINCT TRIM(self_batch_no) AS self_batch_no
  FROM inventory
  WHERE (TRIM(item_code) = TRIM(?) OR TRIM(name) = TRIM(?))
    AND item_type_id = ?
    AND inventory_type_id IN (3,4)
    AND self_batch_no IS NOT NULL
    AND TRIM(self_batch_no) != ''
  ORDER BY self_batch_no DESC
`;

// Fallback query for batches when no specific item_code found
export const GET_BATCHES_FALLBACK = `
  SELECT DISTINCT TRIM(self_batch_no) AS self_batch_no
  FROM inventory
  WHERE item_type_id = ?
    AND inventory_type_id IN (3,4)
    AND self_batch_no IS NOT NULL
    AND TRIM(self_batch_no) != ''
  ORDER BY self_batch_no DESC
`;

// Get available items for used (inward > used)
export const GET_AVAILABLE_ITEMS_FOR_USED = `
  SELECT 
    im.item_code,
    COALESCE(NULLIF(im.item_name, ''), im.item_code) AS name,
    COALESCE(NULLIF(im.unit_of_measurement, ''), 'PCS') AS unit_of_measurement,
    /* totals per type with legacy fallback */
    COALESCE(SUM(CASE WHEN i.inventory_type_id = 4 THEN COALESCE(i.inward_quantity,  i.gross_amount, 0) ELSE 0 END), 0) AS total_inward,
    COALESCE(SUM(CASE WHEN i.inventory_type_id = 5 THEN COALESCE(i.recovery_quantity,i.gross_amount, 0) ELSE 0 END), 0) AS total_recovery,
    COALESCE(SUM(CASE WHEN i.inventory_type_id = 2 THEN COALESCE(i.disposed_quantity,i.gross_amount, 0) ELSE 0 END), 0) AS total_disposed,
    COALESCE(SUM(CASE WHEN i.inventory_type_id = 3 THEN COALESCE(i.used_quantity,    i.gross_amount, 0) ELSE 0 END), 0) AS total_used,
    (
      COALESCE(SUM(CASE WHEN i.inventory_type_id = 4 THEN COALESCE(i.inward_quantity,  i.gross_amount, 0) ELSE 0 END), 0)
      + COALESCE(SUM(CASE WHEN i.inventory_type_id = 5 THEN COALESCE(i.recovery_quantity,i.gross_amount, 0) ELSE 0 END), 0)
      - COALESCE(SUM(CASE WHEN i.inventory_type_id = 2 THEN COALESCE(i.disposed_quantity,i.gross_amount, 0) ELSE 0 END), 0)
      - COALESCE(SUM(CASE WHEN i.inventory_type_id = 3 THEN COALESCE(i.used_quantity,    i.gross_amount, 0) ELSE 0 END), 0)
    ) AS available
  FROM item_master im
  LEFT JOIN inventory i ON i.item_code = im.item_code AND i.item_type_id = im.item_type
  WHERE im.item_type = ?
  GROUP BY im.item_code, im.item_name, im.unit_of_measurement
  HAVING available > 0
  ORDER BY name ASC
`;

// Get available items for disposed (availability > 0 based on formula)
export const GET_AVAILABLE_ITEMS_FOR_DISPOSED = `
  SELECT 
    im.item_code,
    COALESCE(NULLIF(im.item_name, ''), im.item_code) AS name,
    COALESCE(NULLIF(im.unit_of_measurement, ''), 'PCS') AS unit_of_measurement,
    /* totals per type with legacy fallback */
    COALESCE(SUM(CASE WHEN i.inventory_type_id = 4 THEN COALESCE(i.inward_quantity,  i.gross_amount, 0) ELSE 0 END), 0) AS total_inward,
    COALESCE(SUM(CASE WHEN i.inventory_type_id = 5 THEN COALESCE(i.recovery_quantity,i.gross_amount, 0) ELSE 0 END), 0) AS total_recovery,
    COALESCE(SUM(CASE WHEN i.inventory_type_id = 2 THEN COALESCE(i.disposed_quantity,i.gross_amount, 0) ELSE 0 END), 0) AS total_disposed,
    COALESCE(SUM(CASE WHEN i.inventory_type_id = 3 THEN COALESCE(i.used_quantity,    i.gross_amount, 0) ELSE 0 END), 0) AS total_used,
    (
      COALESCE(SUM(CASE WHEN i.inventory_type_id = 4 THEN COALESCE(i.inward_quantity,  i.gross_amount, 0) ELSE 0 END), 0)
      + COALESCE(SUM(CASE WHEN i.inventory_type_id = 5 THEN COALESCE(i.recovery_quantity,i.gross_amount, 0) ELSE 0 END), 0)
      - COALESCE(SUM(CASE WHEN i.inventory_type_id = 2 THEN COALESCE(i.disposed_quantity,i.gross_amount, 0) ELSE 0 END), 0)
      - COALESCE(SUM(CASE WHEN i.inventory_type_id = 3 THEN COALESCE(i.used_quantity,    i.gross_amount, 0) ELSE 0 END), 0)
    ) AS available
  FROM item_master im
  LEFT JOIN inventory i ON i.item_code = im.item_code AND i.item_type_id = im.item_type
  WHERE im.item_type = ?
  GROUP BY im.item_code, im.item_name, im.unit_of_measurement
  HAVING available > 0
  ORDER BY name ASC
`;

// Get packed goods used entries
export const GET_PACKED_GOODS_USED = `
  SELECT
    id,
    name AS "Name",
    gross_amount AS "Qty Used",
    self_batch_no AS "Batch No.",
    inward_location AS "Location",
    inward_date AS "Entry Date"
  FROM inventory
  WHERE item_type_id = 8 AND inventory_type_id = 3
  ORDER BY id DESC
`;

// Get packed goods inward entries
export const GET_PACKED_GOODS_INWARD = `
  SELECT
    id,
    name AS "Name",
    inward_quantity AS "Qty",
    self_batch_no AS "Self Batch No.",
    inward_location AS "Location",
    inward_date AS "Entry Date",
    supplier_name AS "Supplier"
  FROM inventory
  WHERE item_type_id = 8 AND inventory_type_id = 4
  ORDER BY id DESC
`;

// Get inward entries for a specific item type
export const GET_INWARD_ENTRIES = `
  SELECT
    id,
    item_code AS "Item Code",
    name AS "Name",
    inward_quantity AS "Quantity",
    self_batch_no AS "Batch No.",
    inward_location AS "Location",
    inward_date AS "Entry Date",
    supplier_name AS "Supplier"
  FROM inventory
  WHERE item_type_id = ? AND inventory_type_id = 4
  ORDER BY id DESC
`;

// Get used entries for a specific item type with remaining quantity calculation
export const GET_USED_ENTRIES = `
  SELECT
    i.id,
    i.name AS "Name",
    i.used_quantity AS "Qty Used",
    (
      COALESCE((
        SELECT SUM(inward_quantity)
        FROM inventory i2
        WHERE i2.item_type_id = i.item_type_id
          AND i2.inventory_type_id = 4
          AND TRIM(COALESCE(i2.self_batch_no, '')) = TRIM(COALESCE(i.self_batch_no, ''))
          AND TRIM(COALESCE(i2.item_code, '')) = TRIM(COALESCE(i.item_code, ''))
      ), 0) -
      COALESCE((
        SELECT SUM(used_quantity)
        FROM inventory i3
        WHERE i3.item_type_id = i.item_type_id
          AND i3.inventory_type_id = 3
          AND TRIM(COALESCE(i3.self_batch_no, '')) = TRIM(COALESCE(i.self_batch_no, ''))
          AND TRIM(COALESCE(i.item_code, '')) = TRIM(COALESCE(i.item_code, ''))
      ), 0)
    ) AS "Qty Remaining For -",
    i.self_batch_no AS "Batch No.",
    i.inward_location AS "Location",
    i.inward_date AS "Entry Date"
  FROM inventory i
  WHERE i.item_type_id = ? AND i.inventory_type_id = 3
  ORDER BY i.id DESC
`;

// Get inventory entry by ID
export const GET_INVENTORY_ENTRY_BY_ID = `
  SELECT
    id,
    item_code,
    name,
    purchase_rate,
    mrp,
    gst,
    discount,
    unit_of_measurement,
    gross_amount,
    supplier_name,
    inward_date,
    inward_location,
    supplier_batch_no,
    self_batch_no,
    conversion,
    reason_to_dispose,
    note,
    customer_name,
    approve_grn,
    inventory_type_id,
    item_type_id
  FROM inventory
  WHERE id = ? AND item_type_id = ?
`;

// Delete inventory entry by ID
export const DELETE_INVENTORY_ENTRY = `
  DELETE FROM inventory WHERE id = ?
`;

// Delete inventory entries by batch
export const DELETE_INVENTORY_BY_BATCH = `
  DELETE FROM inventory 
  WHERE item_type_id = ? 
    AND TRIM(self_batch_no) = TRIM(?)
`;

// Update inventory entry
export const UPDATE_INVENTORY_ENTRY = `
  UPDATE inventory 
  SET 
    item_code = ?, name = ?, purchase_rate = ?, gross_amount = ?, supplier_name = ?,
    inward_date = ?, inward_location = ?, supplier_batch_no = ?, self_batch_no = ?,
    conversion = ?, reason_to_dispose = ?, note = ?, customer_name = ?,
    approve_grn = ?, inventory_type_id = ?, item_type_id = ?
  WHERE id = ?
`;

// Get closing stock for a specific item type
export const GET_CLOSING_STOCK_DETAILED = `
  SELECT 
    i.item_code,
    i.name,
    i.unit_of_measurement,
    i.inward_location,
    i.self_batch_no,
    (
      /* Inward */
      COALESCE(SUM(CASE WHEN inventory_type_id = 4 THEN COALESCE(inward_quantity, 0) ELSE 0 END), 0)
      /* Recovery */
      + COALESCE(SUM(CASE WHEN inventory_type_id = 5 THEN COALESCE(recovery_quantity, 0) ELSE 0 END), 0)
      /* Disposed */
      - COALESCE(SUM(CASE WHEN inventory_type_id = 2 THEN COALESCE(disposed_quantity, 0) ELSE 0 END), 0)
      /* Used */
      - COALESCE(SUM(CASE WHEN inventory_type_id = 3 THEN COALESCE(used_quantity, 0) ELSE 0 END), 0)
    ) AS quantity
  FROM inventory i
  WHERE i.item_type_id = ? AND TRIM(COALESCE(i.self_batch_no, '')) = TRIM(?)
  GROUP BY i.name, i.unit_of_measurement, i.inward_location, i.self_batch_no
`;

// Get closing stock list for all batches
export const GET_CLOSING_STOCK_LIST = `
  SELECT 
    MAX(id) as id,
    MAX(name) AS "Name",
    (
      /* Inward */
      COALESCE(SUM(CASE WHEN inventory_type_id = 4 THEN COALESCE(inward_quantity, 0) ELSE 0 END), 0)
      /* Recovery */
      + COALESCE(SUM(CASE WHEN inventory_type_id = 5 THEN COALESCE(recovery_quantity, 0) ELSE 0 END), 0)
      /* Disposed */
      - COALESCE(SUM(CASE WHEN inventory_type_id = 2 THEN COALESCE(disposed_quantity, 0) ELSE 0 END), 0)
      /* Used */
      - COALESCE(SUM(CASE WHEN inventory_type_id = 3 THEN COALESCE(used_quantity, 0) ELSE 0 END), 0)
    ) AS "Quantity",
    /* Prefer a real inward batch number to display */
    COALESCE(
      MAX(CASE WHEN inventory_type_id = 4 AND TRIM(COALESCE(self_batch_no, '')) <> '' THEN self_batch_no END),
      MAX(COALESCE(self_batch_no, 'No Batch'))
    ) AS "Batch No."
  FROM inventory
  WHERE item_type_id = ?
  GROUP BY name, self_batch_no
  ORDER BY MAX(id) DESC
`;
