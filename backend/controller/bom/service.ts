import db from "../../utils/db";
import * as sql from "./sql";
import { v4 as uuidv4 } from 'uuid';

// BOM CRUD Operations
export async function createBomService(data: {
  sales_order_id: number;
  customer_name: string;
  company_name: string;
  so_date: string;
}) {
  const bom_id = uuidv4();
  await db.query(sql.CREATE_BOM, [
    bom_id,
    data.sales_order_id,
    data.customer_name,
    data.company_name,
    data.so_date
  ]);
  
  return getBomByIdService(bom_id);
}

export async function getAllBomsService() {
  const [rows] = await db.query(sql.GET_ALL_BOMS);
  return rows;
}

export async function getBomByIdService(bom_id: string) {
  const [rows] = await db.query(sql.GET_BOM_BY_ID, [bom_id]);
  const result = rows as any[];
  return result[0] || null;
}

export async function updateBomService(
  bom_id: string,
  data: {
    sales_order_id: number;
    customer_name: string;
    company_name: string;
    so_date: string;
  }
) {
  await db.query(sql.UPDATE_BOM, [
    data.sales_order_id,
    data.customer_name,
    data.company_name,
    data.so_date,
    bom_id
  ]);
  
  return getBomByIdService(bom_id);
}

export async function deleteBomService(bom_id: string) {
  await db.query(sql.DELETE_BOM, [bom_id]);
  return { deleted: true };
}

// BOM Products Operations
export async function createBomProductService(data: {
  bom_id: string;
  sales_order_item_id: number;
  product_item_id: number;
  quantity: number;
}) {
  const bom_product_id = uuidv4();
  await db.query(sql.CREATE_BOM_PRODUCT, [
    bom_product_id,
    data.bom_id,
    data.sales_order_item_id,
    data.product_item_id,
    data.quantity
  ]);
  
  return getBomProductByIdService(bom_product_id);
}

export async function getBomProductsByBomIdService(bom_id: string) {
  const [rows] = await db.query(sql.GET_BOM_PRODUCTS_BY_BOM_ID, [bom_id]);
  return rows;
}

export async function getBomProductByIdService(bom_product_id: string) {
  const [rows] = await db.query(sql.GET_BOM_PRODUCT_BY_ID, [bom_product_id]);
  const result = rows as any[];
  return result[0] || null;
}

export async function updateBomProductService(
  bom_product_id: string,
  data: {
    sales_order_item_id: number;
    product_item_id: number;
    quantity: number;
  }
) {
  await db.query(sql.UPDATE_BOM_PRODUCT, [
    data.sales_order_item_id,
    data.product_item_id,
    data.quantity,
    bom_product_id
  ]);
  
  return getBomProductByIdService(bom_product_id);
}

export async function deleteBomProductService(bom_product_id: string) {
  await db.query(sql.DELETE_BOM_PRODUCT, [bom_product_id]);
  return { deleted: true };
}

// BOM Product Items Operations
export async function createBomProductItemService(data: {
  name: string;
  quantitly_in_product: number;
  item_master_id: number;
  rm_pm_item_id: number | null;
  allocated_status: string | null;
}) {
  // Some databases don't auto-increment this table. Generate next id manually.
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [maxRows] = await conn.query('SELECT COALESCE(MAX(id), 0) as max_id FROM bom_product_items');
    const nextId = ((maxRows as any[])[0]?.max_id || 0) + 1;

    // Derive name from the RM/PM item if not explicitly provided or placeholder passed
    let resolvedName = data.name;
    if (!resolvedName || resolvedName === "Auto-Created Component") {
      const [nameRows] = await conn.query('SELECT item_name FROM item_master WHERE item_id = ?', [data.rm_pm_item_id]);
      const derived = (nameRows as any[])[0]?.item_name;
      resolvedName = derived || data.name || '';
    }

    await conn.query(sql.CREATE_BOM_PRODUCT_ITEM, [
      nextId,
      resolvedName,
      data.quantitly_in_product,
      data.item_master_id,
      data.rm_pm_item_id,
      data.allocated_status,
    ]);

    await conn.commit();
    return getBomProductItemByIdService(nextId);
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

export async function getAllBomProductItemsService() {
  const [rows] = await db.query(sql.GET_BOM_PRODUCT_ITEMS);
  return rows;
}

export async function getBomProductItemByIdService(id: number) {
  const [rows] = await db.query(sql.GET_BOM_PRODUCT_ITEM_BY_ID, [id]);
  const result = rows as any[];
  return result[0] || null;
}

export async function updateBomProductItemService(
  id: number,
  data: {
    name: string;
    quantitly_in_product: number;
    item_master_id: number;
    rm_pm_item_id: number | null;
    allocated_status: string | null;
  }
) {
  await db.query(sql.UPDATE_BOM_PRODUCT_ITEM, [
    data.name,
    data.quantitly_in_product,
    data.item_master_id,
    data.rm_pm_item_id,
    data.allocated_status,
    id
  ]);
  
  return getBomProductItemByIdService(id);
}

export async function deleteBomProductItemService(id: number) {
  await db.query(sql.DELETE_BOM_PRODUCT_ITEM, [id]);
  return { deleted: true };
}

// Search and Utility Operations
export async function searchSalesOrdersService() {
  const [rows] = await db.query(sql.SEARCH_SALES_ORDERS);
  return rows;
}

export async function getSalesOrderItemsService(sales_order_id: number) {
  const [rows] = await db.query(sql.GET_SALES_ORDER_ITEMS, [sales_order_id]);
  return rows;
}

export async function getProductItemsByProductIdService(product_id: number) {
  const [rows] = await db.query(sql.GET_PRODUCT_ITEMS_BY_PRODUCT_ID, [product_id]);
  return rows;
}

export async function checkBomExistsForSalesOrderService(sales_order_id: number) {
  const [rows] = await db.query(sql.CHECK_BOM_EXISTS_FOR_SALES_ORDER, [sales_order_id]);
  const result = rows as any[];
  return result[0].count > 0;
}

export async function getItemMasterProductsService() {
  const [rows] = await db.query(sql.GET_ITEM_MASTER_PRODUCTS);
  return rows;
}

export async function getDetailedBomService(bom_id: string) {
  const [rows] = await db.query(sql.GET_DETAILED_BOM, [bom_id]);
  return rows;
}

export async function findItemByNameOrCodeService(name: string, code: string | null = null) {
  const searchCode = code || name; // If code is null, search using the name in both fields
  const [rows] = await db.query(sql.FIND_ITEM_BY_NAME_OR_CODE, [name, searchCode]);
  const result = rows as any[];
  return result[0] || null;
}

export async function getRawMaterialsForProductService(productItemId: number) {
  const [rows] = await db.query(sql.GET_RAW_MATERIALS_FOR_PRODUCT, [productItemId]);
  return rows;
}

// Update the function to get all BOM product items
export async function getBomProductItemsService() {
  const [rows] = await db.query(sql.GET_ALL_BOM_PRODUCT_ITEMS);
  return rows;
}

// Add a function to get BOM product items by product item ID
export async function getBomProductItemsByProductIdService(productItemId: number) {
  const [rows] = await db.query(sql.GET_BOM_PRODUCT_ITEMS, [productItemId]);
  return rows;
}
// BOM Item Parameters Operations
export async function getBomItemParametersByItemIdService(itemId: number) {
  const [rows] = await db.query(sql.GET_BOM_ITEM_PARAMETERS_BY_ITEM_ID, [itemId]);
  return rows;
}

export async function createBomItemParameterService(data: {
  bom_item_id: number;
  param_name: string;
  param_value: string;
}) {
  // Generate UUID for param_id
  const paramId = uuidv4();
  
  const [result] = await db.query(sql.CREATE_BOM_ITEM_PARAMETER, [
    paramId,
    data.bom_item_id,
    data.param_name,
    data.param_value
  ]);
  
  return getBomItemParameterByIdService(paramId);
}

export async function getBomItemParameterByIdService(paramId: string) {
  const [rows] = await db.query(sql.GET_BOM_ITEM_PARAMETER_BY_ID, [paramId]);
  const result = rows as any[];
  return result[0] || null;
}

export async function updateBomItemParameterService(
  paramId: string,
  data: {
    param_name: string;
    param_value: string;
  }
) {
  await db.query(sql.UPDATE_BOM_ITEM_PARAMETER, [
    data.param_name,
    data.param_value,
    paramId
  ]);
  
  return getBomItemParameterByIdService(paramId);
}
export async function deleteBomItemParameterService(id: number) {
  await db.query(sql.DELETE_BOM_ITEM_PARAMETER, [id]);
  return { deleted: true };
}

// Combined Product Items and Parameters Operations
export async function getBomProductItemWithParametersService(id: number) {
  const item = await getBomProductItemByIdService(id);
  if (!item) return null;
  
  const parameters = await getBomItemParametersByItemIdService(id);
  
  return {
    ...item,
    parameters
  };
}

export async function saveBomProductItemWithParametersService(data: {
  id?: number;
  name: string;
  quantitly_in_product: number;
  item_master_id: number;
  rm_pm_item_id: number | null;
  allocated_status: string | null;
  parameters: Array<{ param_id?: string; param_name: string; param_value: string; }>;
}) {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    let itemId = data.id;
    
    if (itemId) {
      // Update existing item - just update the quantity since that's what we want
      await conn.query(sql.UPDATE_BOM_PRODUCT_ITEM_QUANTITY, [
        data.quantitly_in_product,
        itemId
      ]);
      
      // IMPORTANT FIX: Delete all existing parameters for this item first
      // This ensures we don't accumulate parameters with each update
      await conn.query(sql.DELETE_ALL_PARAMETERS_FOR_ITEM, [itemId]);
      
      // Then add all parameters from the form (both new and existing)
      if (data.parameters && data.parameters.length > 0) {
        for (const param of data.parameters) {
          // Generate a new UUID for each parameter
          const paramId = uuidv4();
          await conn.query(sql.CREATE_BOM_ITEM_PARAMETER, [
            paramId,
            itemId,
            param.param_name,
            param.param_value
          ]);
        }
      }
    } else {
      // For new items - continue with creation logic
      // Get next ID for bom_product_items since it's not auto-increment
      const [maxRows] = await conn.query('SELECT MAX(id) as max_id FROM bom_product_items');
      const maxResult = maxRows as any[];
      const maxId = maxResult[0]?.max_id || 0;
      itemId = maxId + 1;
      
      // Create new item
      await conn.query(sql.CREATE_BOM_PRODUCT_ITEM, [
        itemId,
        data.name,
        data.quantitly_in_product,
        data.item_master_id,
        data.rm_pm_item_id,
        data.allocated_status
      ]);
      
      // Add parameters for new item
      if (data.parameters && data.parameters.length > 0) {
        for (const param of data.parameters) {
          const paramId = uuidv4();
          await conn.query(sql.CREATE_BOM_ITEM_PARAMETER, [
            paramId,
            itemId,
            param.param_name,
            param.param_value
          ]);
        }
      }
    }
    
    await conn.commit();
    
    return getBomProductItemWithParametersService(itemId as number);
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}