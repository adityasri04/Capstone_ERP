import { RowDataPacket, OkPacket } from 'mysql2';
import db from '../../utils/db';
import * as sql from './sql';

export interface InstallationItem extends RowDataPacket {
  id: number;
  item_master_id: number;
  item_type: string;
  item_name: string;
  item_code: string;
  hsn_code: string;
  model_no: string;
  specification: string;
  installation_status: 'ready to dispatch' | 'dispatched' | 'installation completed';
  steps?: InstallationStep[];
}

export interface InstallationStep extends RowDataPacket {
  id: number;
  installation_id: number;
  parameter: string;
  chk_box: 'Yes' | 'No';
}


export async function createInstallationForItemService(itemMasterId: number) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Check if installation already exists
    const [existingRows] = await connection.query(sql.CHECK_INSTALLATION_EXISTS, [itemMasterId]);
    if ((existingRows as any[]).length > 0) {
      return (existingRows as any[])[0].id;
    }

    // Create new installation entry
    const [result] = await connection.query(sql.INSERT_INSTALLATION, [itemMasterId]);
    const installationId = (result as OkPacket).insertId;

    await connection.commit();
    return installationId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function getInstallationByIdService(id: number) {
  const [rows] = await db.query(sql.GET_INSTALLATION_BY_ID, [id]);
  const installations = rows as any[];
  
  if (installations.length === 0) return null;
  
  const installation = installations[0];
  if (installation.steps) {
    installation.steps = JSON.parse(`[${installation.steps}]`);
  } else {
    installation.steps = [];
  }
  
  return installation;
}

export async function getInstallationStepsService(installationId: number) {
  const [rows] = await db.query(sql.GET_INSTALLATION_STEPS, [installationId]);
  return rows as InstallationStep[];
}

export async function addInstallationStepService(
  installationId: number, 
  parameter: string
) {
  const [result] = await db.query(
    sql.INSERT_INSTALLATION_STEP, 
    [installationId, parameter, 'No']
  );
  return (result as OkPacket).insertId;
}

export async function updateInstallationStepStatusService(
  stepId: number, 
  status: 'Yes' | 'No'
) {
  const [result] = await db.query(
    sql.UPDATE_INSTALLATION_STEP_STATUS, 
    [status, stepId]
  );
  return (result as OkPacket).affectedRows > 0;
}

export async function updateInstallationStatusService(
  id: number, 
  status: 'ready to dispatch' | 'dispatched' | 'installation completed'
) {
  const [result] = await db.query(
    sql.UPDATE_INSTALLATION_STATUS, 
    [status, id]
  );
  return (result as OkPacket).affectedRows > 0;
}

export async function deleteInstallationStepService(
  stepId: number, 
  installationId: number
) {
  const [result] = await db.query(
    sql.DELETE_INSTALLATION_STEP, 
    [stepId, installationId]
  );
  return (result as OkPacket).affectedRows > 0;
}

export async function getSalesOrdersWithQualityItemsService() {
  // First, sync quality items to installations table
  await db.query(sql.SYNC_QUALITY_TO_INSTALLATIONS);
  
  const [rows] = await db.query(sql.GET_SALES_ORDERS_WITH_QUALITY_ITEMS);
  return rows as any[];
}

export async function getInstallationItemsBySalesOrderService(salesOrderId: number) {
  // Sync before fetching
  await db.query(sql.SYNC_QUALITY_TO_INSTALLATIONS);
  
  const [rows] = await db.query(sql.GET_INSTALLATION_ITEMS_BY_SALES_ORDER, [salesOrderId]);
  return rows as InstallationItem[];
}
