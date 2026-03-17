// BOM CRUD Operations
export const CREATE_BOM = `
  INSERT INTO bom (bom_id, sales_order_id, customer_name, company_name, so_date)
  VALUES (?, ?, ?, ?, ?)
`;

export const GET_ALL_BOMS = `
  SELECT b.*, sco.customer_name, sco.date as order_date
  FROM bom b
  JOIN sales_closed_order sco ON b.sales_order_id = sco.sales_closed_order_id
  ORDER BY b.so_date DESC
`;

export const GET_BOM_BY_ID = `
  SELECT b.*, sco.customer_name, sco.date as order_date
  FROM bom b
  JOIN sales_closed_order sco ON b.sales_order_id = sco.sales_closed_order_id
  WHERE b.bom_id = ?
`;

export const UPDATE_BOM = `
  UPDATE bom
  SET sales_order_id = ?, customer_name = ?, company_name = ?, so_date = ?
  WHERE bom_id = ?
`;

export const DELETE_BOM = `
  DELETE FROM bom
  WHERE bom_id = ?
`;

// BOM Products CRUD Operations
export const CREATE_BOM_PRODUCT = `
  INSERT INTO bom_products (bom_product_id, bom_id, sales_order_item_id, product_item_id, quantity)
  VALUES (?, ?, ?, ?, ?)
`;

export const GET_BOM_PRODUCTS_BY_BOM_ID = `
  SELECT 
    bp.*,
    sol.product_name, 
    sol.quantity as so_quantity,
    sol.Item_code,
    im.item_name
  FROM bom_products bp
  JOIN sc_orders_list sol ON bp.sales_order_item_id = sol.id
  LEFT JOIN item_master im ON bp.product_item_id = im.item_id
  WHERE bp.bom_id = ?
`;

export const GET_BOM_PRODUCT_BY_ID = `
  SELECT bp.*, sol.product_name, sol.quantity as so_quantity, im.item_name
  FROM bom_products bp
  JOIN sc_orders_list sol ON bp.sales_order_item_id = sol.id
  JOIN item_master im ON bp.product_item_id = im.item_id
  WHERE bp.bom_product_id = ?
`;

export const UPDATE_BOM_PRODUCT = `
  UPDATE bom_products
  SET sales_order_item_id = ?, product_item_id = ?, quantity = ?
  WHERE bom_product_id = ?
`;

export const DELETE_BOM_PRODUCT = `
  DELETE FROM bom_products
  WHERE bom_product_id = ?
`;

// BOM Product Items CRUD Operations
export const CREATE_BOM_PRODUCT_ITEM = `
  INSERT INTO bom_product_items (id, name, quantitly_in_product, item_master_id, rm_pm_item_id, allocated_status)
  VALUES (?, ?, ?, ?, ?, ?)
`;

export const GET_BOM_PRODUCT_ITEMS = `
  SELECT 
    bpi.id, 
    bpi.name, 
    bpi.quantitly_in_product,
    bpi.item_master_id, 
    bpi.rm_pm_item_id,
    bpi.allocated_status,
    im.item_name as raw_material_name,
    im.item_type
  FROM bom_product_items bpi
  LEFT JOIN item_master im ON bpi.rm_pm_item_id = im.item_id
  WHERE bpi.item_master_id = ?
`;

export const GET_BOM_PRODUCT_ITEM_BY_ID = `
  SELECT 
    bpi.id, 
    bpi.name, 
    bpi.quantitly_in_product,
    bpi.item_master_id, 
    bpi.rm_pm_item_id,
    bpi.allocated_status,
    im.item_name as raw_material_name,
    im.item_type
  FROM bom_product_items bpi
  LEFT JOIN item_master im ON bpi.rm_pm_item_id = im.item_id
  WHERE bpi.id = ?
`;

export const UPDATE_BOM_PRODUCT_ITEM = `
  UPDATE bom_product_items
  SET name = ?, quantitly_in_product = ?, item_master_id = ?, rm_pm_item_id = ?, allocated_status = ?
  WHERE id = ?
`;

export const DELETE_BOM_PRODUCT_ITEM = `
  DELETE FROM bom_product_items
  WHERE id = ?
`;

// Search queries for Sales Orders
export const SEARCH_SALES_ORDERS = `
  SELECT sco.sales_closed_order_id, sco.customer_name, sco.date, sco.status
  FROM sales_closed_order sco
  WHERE sco.status = 'closed'
  ORDER BY sco.date DESC
`;

export const GET_SALES_ORDER_ITEMS = `
  SELECT sol.id, sol.product_name, sol.quantity, sol.Item_code
  FROM sc_orders_list sol
  WHERE sol.sales_order_id = ?
`;

// Raw Materials search for products
export const GET_RAW_MATERIALS_FOR_PRODUCT = `
  SELECT 
    bpi.id,
    bpi.name,
    bpi.quantitly_in_product,
    bpi.rm_pm_item_id,
    bpi.allocated_status,
    im.item_id,
    im.item_name,
    im.item_type
  FROM bom_product_items bpi
  JOIN item_master im ON bpi.rm_pm_item_id = im.item_id
  WHERE bpi.item_master_id = ?
`;

// Get BOM Product Items by Product
export const GET_PRODUCT_ITEMS_BY_PRODUCT_ID = `
  SELECT bpi.*
  FROM bom_product_items bpi
  WHERE bpi.item_master_id = ?
`;

// Check if BOM exists for Sales Order
export const CHECK_BOM_EXISTS_FOR_SALES_ORDER = `
  SELECT COUNT(*) as count
  FROM bom
  WHERE sales_order_id = ?
`;

// Get all items in Item Master for dropdown selection
export const GET_ITEM_MASTER_PRODUCTS = `
  SELECT item_id, item_name, item_type
  FROM item_master
  WHERE item_type IN ('5', '2', '6', '4' , '8')
`;

// Get detailed BOM information (for reports/details page)
export const GET_DETAILED_BOM = `
  SELECT 
    b.bom_id, 
    b.sales_order_id,
    b.customer_name,
    b.company_name,
    b.so_date,
    sco.date as order_date,
    sco.delivery_challan,
    bp.bom_product_id,
    sol.product_name,
    bp.quantity,
    im.item_name as finished_product_name
  FROM bom b
  JOIN sales_closed_order sco ON b.sales_order_id = sco.sales_closed_order_id
  LEFT JOIN bom_products bp ON b.bom_id = bp.bom_id
  LEFT JOIN sc_orders_list sol ON bp.sales_order_item_id = sol.id
  LEFT JOIN item_master im ON bp.product_item_id = im.item_id
  WHERE b.bom_id = ?
`;

export const FIND_ITEM_BY_NAME_OR_CODE = `
  SELECT item_id, item_name, item_code
  FROM item_master
  WHERE item_name = ? OR item_code = ?
  LIMIT 1
`;

export const GET_ALL_BOM_PRODUCT_ITEMS = `
  SELECT 
    bpi.id, 
    bpi.name, 
    bpi.quantitly_in_product,
    bpi.item_master_id, 
    bpi.rm_pm_item_id,
    bpi.allocated_status,
    im.item_name as raw_material_name,
    im2.item_name as product_name
  FROM bom_product_items bpi
  LEFT JOIN item_master im ON bpi.rm_pm_item_id = im.item_id
  LEFT JOIN item_master im2 ON bpi.item_master_id = im2.item_id
`;
// BOM Item Parameters CRUD Operations
export const CREATE_BOM_ITEM_PARAMETER = `
  INSERT INTO bom_item_parameters (param_id, bom_item_id, param_name, param_value)
  VALUES (?, ?, ?, ?)
`;

export const GET_BOM_ITEM_PARAMETERS_BY_ITEM_ID = `
  SELECT param_id, bom_item_id, param_name, param_value
  FROM bom_item_parameters
  WHERE bom_item_id = ?
`;

export const GET_BOM_ITEM_PARAMETER_BY_ID = `
  SELECT param_id, bom_item_id, param_name, param_value
  FROM bom_item_parameters
  WHERE param_id = ?
`;

export const UPDATE_BOM_ITEM_PARAMETER = `
  UPDATE bom_item_parameters
  SET param_name = ?, param_value = ?
  WHERE param_id = ?
`;

export const DELETE_BOM_ITEM_PARAMETER = `
  DELETE FROM bom_item_parameters
  WHERE param_id = ?
`;

export const DELETE_ALL_PARAMETERS_FOR_ITEM = `
  DELETE FROM bom_item_parameters
  WHERE bom_item_id = ?
`;

// Combined Product Items with Parameters query
export const GET_BOM_PRODUCT_ITEM_WITH_PARAMETERS = `
  SELECT 
    bpi.id, 
    bpi.name, 
    bpi.quantitly_in_product,
    bpi.item_master_id, 
    bpi.rm_pm_item_id,
    bpi.allocated_status,
    im.item_name as raw_material_name,
    param.param_id,
    param.param_name,
    param.param_value
  FROM bom_product_items bpi
  LEFT JOIN item_master im ON bpi.rm_pm_item_id = im.item_id
  LEFT JOIN bom_item_parameters param ON bpi.id = param.bom_item_id
  WHERE bpi.id = ?
`;

// SQL to update only the quantity
export const UPDATE_BOM_PRODUCT_ITEM_QUANTITY = `
  UPDATE bom_product_items
  SET quantitly_in_product = ?
  WHERE id = ?
`;