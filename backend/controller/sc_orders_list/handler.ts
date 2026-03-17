import { Request, Response } from "express";
import { 
  getItemsBySalesOrderIdService, 
  createItemService, 
  updateItemService, 
  deleteItemService,
  getAllItemsService,
  getItemByIdService
} from "./service";

// Get items by sales order ID
export async function getItemsBySalesOrderId(req: Request, res: Response): Promise<void> {
  try {
    const salesOrderId = parseInt(req.params.salesOrderId);
    
    if (isNaN(salesOrderId)) {
      res.status(400).json({ success: false, error: "salesOrderId must be a number" });
      return;
    }
    
    console.log(`Fetching items for sales order ID: ${salesOrderId}`);
    const items = await getItemsBySalesOrderIdService(salesOrderId);
    console.log(`Found ${items.length} items for sales order ID: ${salesOrderId}`);
    console.log('Items:', items);
    
    if (!items || items.length === 0) {
      console.log(`No items found for sales order ID: ${salesOrderId}`);
      res.json({ success: true, payload: [], message: "No items found for this sales order" });
      return;
    }
    
    res.json({ success: true, payload: items });
  } catch (err) {
    console.error("Error in getItemsBySalesOrderId:", err);
    
    // Provide more specific error messages
    let errorMessage = "Failed to fetch items";
    if (err instanceof Error) {
      if (err.message.includes("ER_NO_SUCH_TABLE")) {
        errorMessage = "Database table 'sc_orders_list' does not exist";
      } else if (err.message.includes("ER_BAD_FIELD_ERROR")) {
        errorMessage = "Database column 'sales_order_id' does not exist in table 'sc_orders_list'";
      } else if (err.message.includes("ER_ACCESS_DENIED_ERROR")) {
        errorMessage = "Database access denied - check database permissions";
      } else if (err.message.includes("ECONNREFUSED")) {
        errorMessage = "Cannot connect to database - check database server";
      }
    }
    
    res.status(500).json({ 
      success: false, 
      error: errorMessage,
      details: String(err)
    });
  }
}

// Get item by ID
export async function getItemById(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "id must be a number" });
      return;
    }
    
    const item = await getItemByIdService(id);
    
    if (!item) {
      res.status(404).json({ success: false, error: "Item not found" });
      return;
    }
    
    res.json({ success: true, payload: item });
  } catch (err) {
    console.error("Error in getItemById:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Create new item
export async function createItem(req: Request, res: Response): Promise<void> {
  try {
    const data = req.body;
    
    if (!data || Object.keys(data).length === 0) {
      res.status(400).json({ success: false, error: "Request body is required" });
      return;
    }
    
    const result = await createItemService(data);
    res.json({ success: true, message: "Item added successfully", payload: result });
  } catch (err) {
    console.error("Error in createItem:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Update existing item
export async function updateItem(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "id must be a number" });
      return;
    }
    
    const data = req.body;
    
    if (!data || Object.keys(data).length === 0) {
      res.status(400).json({ success: false, error: "Request body is required" });
      return;
    }
    
    await updateItemService(id, data);
    res.json({ success: true, message: "Item updated successfully" });
  } catch (err) {
    console.error("Error in updateItem:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Delete item by ID
export async function deleteItem(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "id must be a number" });
      return;
    }
    
    await deleteItemService(id);
    res.json({ success: true, message: "Item deleted successfully" });
  } catch (err) {
    console.error("Error in deleteItem:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Get all items
export async function getAllItems(req: Request, res: Response): Promise<void> {
  try {
    const items = await getAllItemsService();
    res.json({ success: true, payload: items });
  } catch (err) {
    console.error("Error in getAllItems:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

// Debug function to check table structure
export async function debugTableStructure(req: Request, res: Response): Promise<void> {
  try {
    const dbModule = await import("../../utils/db");
    const db = dbModule.default;
    
    // Test database connection first
    try {
      await db.query('SELECT 1 as test');
      console.log('Database connection successful');
    } catch (dbError) {
      console.error('Database connection failed:', dbError);
      res.status(500).json({ 
        success: false, 
        error: "Database connection failed",
        details: String(dbError)
      });
      return;
    }
    
    // Check if table exists and get its structure
    const [tableExists] = await db.query(`
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_schema = DATABASE() 
      AND table_name = 'sc_orders_list'
    `);
    
    if ((tableExists as any[])[0]?.count === 0) {
      // Try alternative table names
      const alternativeNames = ['sc_orders_list', 'scOrdersList', 'scorderslist', 'sales_orders_list', 'sales_orders_items'];
      let foundTable = null;
      
      for (const tableName of alternativeNames) {
        try {
          const [altTableExists] = await db.query(`
            SELECT COUNT(*) as count 
            FROM information_schema.tables 
            WHERE table_schema = DATABASE() 
            AND table_name = ?
          `, [tableName]);
          
          if ((altTableExists as any[])[0]?.count > 0) {
            foundTable = tableName;
            break;
          }
        } catch (e) {
          console.log(`Error checking table ${tableName}:`, e);
        }
      }
      
      res.json({ 
        success: false, 
        error: "Table 'sc_orders_list' does not exist",
        foundAlternativeTable: foundTable,
        availableTables: await getAvailableTables(db)
      });
      return;
    }
    
    // Get table structure
    const [columns] = await db.query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_KEY
      FROM information_schema.columns 
      WHERE table_schema = DATABASE() 
      AND table_name = 'sc_orders_list'
      ORDER BY ORDINAL_POSITION
    `);
    
    // Get sample data
    const [sampleData] = await db.query(`
      SELECT * FROM sc_orders_list LIMIT 5
    `);
    
    // Check if sales_order_id column exists and has data
    let salesOrderIdCheck = null;
    try {
      const [salesOrderIdData] = await db.query(`
        SELECT DISTINCT sales_order_id, COUNT(*) as count 
        FROM sc_orders_list 
        GROUP BY sales_order_id 
        LIMIT 10
      `);
      salesOrderIdCheck = salesOrderIdData;
    } catch (e) {
      salesOrderIdCheck = { error: String(e) };
    }
    
    // Check if sales_closed_order table exists and has data
    let salesClosedOrderCheck = null;
    try {
      const [salesClosedOrderData] = await db.query(`
        SELECT COUNT(*) as count FROM sales_closed_order
      `);
      salesClosedOrderCheck = (salesClosedOrderData as any[])[0];
    } catch (e) {
      salesClosedOrderCheck = { error: String(e) };
    }
    
    // Check foreign key relationship
    let foreignKeyCheck = null;
    try {
      const [foreignKeyData] = await db.query(`
        SELECT 
          sc.sales_order_id,
          sco.sales_closed_order_id,
          sc.product_name
        FROM sc_orders_list sc
        LEFT JOIN sales_closed_order sco ON sc.sales_order_id = sco.sales_closed_order_id
        LIMIT 5
      `);
      foreignKeyCheck = foreignKeyData;
    } catch (e) {
      foreignKeyCheck = { error: String(e) };
    }
    
    res.json({ 
      success: true, 
      tableExists: true,
      columns: columns,
      sampleData: sampleData,
      rowCount: await getRowCount(db),
      salesOrderIdCheck: salesOrderIdCheck,
      salesClosedOrderCheck: salesClosedOrderCheck,
      foreignKeyCheck: foreignKeyCheck
    });
  } catch (err) {
    console.error("Error in debugTableStructure:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}

async function getAvailableTables(db: any): Promise<string[]> {
  const [tables] = await db.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = DATABASE()
  `);
  return (tables as any[]).map((t: any) => t.table_name);
}

async function getRowCount(db: any): Promise<number> {
  const [result] = await db.query(`
    SELECT COUNT(*) as count FROM sc_orders_list
  `);
  return (result as any[])[0]?.count || 0;
}
