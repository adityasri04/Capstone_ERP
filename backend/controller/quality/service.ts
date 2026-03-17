import { RowDataPacket, OkPacket } from 'mysql2';
import db from '../../utils/db';
import * as sql from './sql';
import { 
  QualityMaster, 
  QualityParameter,
  CreateQualityMasterDTO,
  UpdateQualityMasterDTO,
  UpdateQualityReportDTO,
  SalesOrderWithCompletedItems,
  CompletedItem
} from '../../types/quality';

export async function getAllQualityService(): Promise<QualityMaster[]> {
  const [rows] = await db.query(sql.GET_ALL_QUALITY);
  const qualityItems = rows as QualityMaster[];

  // Fetch parameters for each quality item
  for (const item of qualityItems) {
    const [paramRows] = await db.query(sql.GET_QUALITY_PARAMETERS, [item.id]);
    item.parameters = paramRows as QualityParameter[];
  }

  return qualityItems;
}

export async function getQualityByIdService(id: number): Promise<QualityMaster | null> {
  const [rows] = await db.query(sql.GET_QUALITY_BY_ID, [id]);
  const qualityItems = rows as QualityMaster[];

  if (qualityItems.length === 0) return null;

  const item = qualityItems[0];
  const [paramRows] = await db.query(sql.GET_QUALITY_PARAMETERS, [item.id]);
  item.parameters = paramRows as QualityParameter[];

  return item;
}

export async function createQualityService(data: CreateQualityMasterDTO): Promise<QualityMaster> {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Check if quality record already exists for the item
    const [existRows] = await connection.query(sql.CHECK_QUALITY_EXISTS, [data.item_master_id]);
    const existingRows = existRows as RowDataPacket[];
    
    if (existingRows.length > 0) {
      throw new Error(`Quality parameters for this item already exist with ID: ${existingRows[0].id}`);
    }

    // Create quality record
    const [result] = await connection.query(sql.INSERT_QUALITY, [data.item_master_id]);
    const qualityId = (result as OkPacket).insertId;

    // Create parameter records
    if (data.parameters && data.parameters.length > 0) {
      for (const param of data.parameters) {
        await connection.query(sql.INSERT_QUALITY_PARAMETER, [
          qualityId,
          param.parameter,
          param.value
        ]);
      }
    }

    await connection.commit();

    return await getQualityByIdService(qualityId) as QualityMaster;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateQualityService(data: UpdateQualityMasterDTO): Promise<QualityMaster> {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Get existing parameters for comparison
    const [existingParamRows] = await connection.query(sql.GET_QUALITY_PARAMETERS, [data.id]);
    const existingParams = existingParamRows as QualityParameter[];
    const existingParamIds = new Set(existingParams.map(p => p.id));

    // Process parameter updates
    if (data.parameters && data.parameters.length > 0) {
      for (const param of data.parameters) {
        if (param.id && existingParamIds.has(param.id)) {
          // Update existing parameter
          await connection.query(sql.UPDATE_QUALITY_PARAMETER, [
            param.parameter,
            param.value,
            param.id
          ]);
          existingParamIds.delete(param.id);
        } else {
          // Add new parameter
          await connection.query(sql.INSERT_QUALITY_PARAMETER, [
            data.id,
            param.parameter,
            param.value
          ]);
        }
      }
    }

    // Delete parameters that weren't in the update
    for (const paramId of existingParamIds) {
      await connection.query(sql.DELETE_QUALITY_PARAMETER, [paramId, data.id]);
    }

    await connection.commit();

    return await getQualityByIdService(data.id) as QualityMaster;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deleteQualityService(id: number): Promise<boolean> {
  const [result] = await db.query(sql.DELETE_QUALITY, [id]);
  return (result as OkPacket).affectedRows > 0;
}

export async function searchItemMasterService(term: string): Promise<any[]> {
  const searchTerm = `%${term}%`;
  const [rows] = await db.query(sql.GET_ITEM_MASTER_BY_SEARCH, [searchTerm, searchTerm]);
  return rows as any[];
}

// Quality Reports
export async function getSalesOrdersWithCompletedItemsService(): Promise<SalesOrderWithCompletedItems[]> {
  const [rows] = await db.query(sql.GET_SALES_ORDERS_WITH_COMPLETED_ITEMS);
  return rows as SalesOrderWithCompletedItems[];
}

export async function getCompletedItemsBySalesOrderService(salesOrderId: number): Promise<CompletedItem[]> {
  const [rows] = await db.query(sql.GET_COMPLETED_ITEMS_BY_SALES_ORDER, [salesOrderId]);
  const allItems = rows as CompletedItem[];
  
  // Filter to only include items with completed production
  const completedItems = allItems.filter(item => item.production_completed === 'Yes');
  console.log(`Found ${completedItems.length} items with completed production out of ${allItems.length} total items`);
  
  // Check if each item has quality parameters defined
  for (const item of completedItems) {
    if (item.quality_id) {
      item.has_quality_check = true;
    } else {
      const [checkRows] = await db.query(sql.CHECK_ITEM_HAS_QUALITY_CHECK, [item.product_item_id]);
      item.has_quality_check = (checkRows as any)[0]?.has_quality_check || false;
    }
  }
  
  return completedItems;
}

export async function updateQualityReportService(qualityId: number, data: UpdateQualityReportDTO): Promise<QualityMaster> {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Log the incoming data for debugging
    console.log('Updating quality report with data:', data);

    // Make sure parameters exists and is an array
    if (!data.parameters || !Array.isArray(data.parameters)) {
      throw new Error('Parameters array is required');
    }

    // Update quality parameters
    for (const param of data.parameters) {
      if (param.id) {
        // Update existing parameter
        await connection.query(
          'UPDATE quality_parameters SET actual_value = ?, chk_box = ? WHERE id = ?', 
          [param.actual_value, param.chk_box, param.id]
        );
      } else if (param.parameter) {
        // Add new parameter
        await connection.query(
          'INSERT INTO quality_parameters (quality_id, parameter, value, actual_value, chk_box) VALUES (?, ?, ?, ?, ?)',
          [qualityId, param.parameter, param.value || null, param.actual_value || null, param.chk_box || 'No']
        );
      }
    }

    await connection.commit();

    return await getQualityByIdService(qualityId) as QualityMaster;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deleteQualityParameterService(paramId: number, qualityId: number): Promise<boolean> {
  const [result] = await db.query(sql.DELETE_QUALITY_PARAMETER, [paramId, qualityId]);
  return (result as OkPacket).affectedRows > 0;
}