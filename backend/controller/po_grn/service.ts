import db from "../../utils/db";
import * as sql from "./sql";
import { GRN } from "../../types/grn";

export async function createGRNService(data: GRN) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const inventoryIds: number[] = [];

    for (const item of data.items) {
      // Fetch item_type from item_master
      const [itemMasterRows] = await connection.query(
        `SELECT item_type FROM item_master WHERE item_id = ? OR item_code = ? LIMIT 1`,
        [item.item_id, item.material_code]
      );
      const itemType = (itemMasterRows as any[])[0]?.item_type || null;

      // Insert the item into inventory
      const inventoryQuery = `
        INSERT INTO inventory (
          item_code, name, purchase_rate, mrp, gst, discount, unit_of_measurement,
          supplier_name, inward_date, inward_location, supplier_batch_no, self_batch_no,
          conversion, note, gross_amount, approve_grn, inventory_type_id, item_type_id, inward_quantity
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const inventoryValues = [
        item.material_code,
        item.item_name,
        item.unit_price,
        item.unit_price, // Assuming MRP is the same as unit price
        0, // GST (default to 0 for now)
        0, // Discount (default to 0 for now)
        "Pcs", // Unit of measurement (default to "Pcs")
        data.supplier_name,
        data.grn_date,
        "Warehouse", // Default location
        item.batch_no || null, // Supplier batch number
        item.batch_no || null, // Self batch number (from PO batch number)
        null, // Conversion (default to null)
        `Generated from GRN ${data.grn_no}`,
        item.total_amount,
        data.approve_grn || "no", // GRN approval status
        4, // Inventory type ID (assuming "Inward" type)
        itemType, // Include item_type_id
        item.quantity_received.toString(), // Inward quantity
      ];

      const [inventoryResult] = await connection.query(inventoryQuery, inventoryValues);
      inventoryIds.push((inventoryResult as any).insertId);
    }

    const [grnResult] = await connection.query(sql.CREATE_GRN, [
      data.grn_no,
      data.grn_date,
      data.purchase_order_no,
      data.supplier_name,
      data.transporter_name,
      data.approve_grn || "no",
      inventoryIds[0], // Use the first inventory ID for the GRN
    ]);

    // Update PO status to "Closed"
    await connection.query(sql.UPDATE_PO_STATUS, ["Close", data.purchase_order_no]);

    const grnId = (grnResult as any).insertId;

    await connection.commit();
    return { success: true, grnId, inventoryIds };
  } catch (error) {
    await connection.rollback();
    console.error("Error creating GRN:", error);
    throw new Error("Failed to create GRN");
  } finally {
    connection.release();
  }
}

export async function getGRNByIdService(grnId: number) {
  const [rows]: [any[], any] = await db.query(sql.GET_GRN_BY_ID, [grnId]);
  return rows[0] || null;
}

export async function updateGRNService(grnId: number, data: GRN) {
  const connection = await db.getConnection();
  try {
    const [result] = await connection.query(sql.UPDATE_GRN, [
      data.grn_no,
      data.grn_date,
      data.purchase_order_no,
      data.supplier_name,
      data.transporter_name,
      data.approve_grn || "no",
      data.inventory_id,
      grnId,
    ]);
    const affectedRows = (result as { affectedRows?: number }).affectedRows || 0;
    return { success: affectedRows > 0 };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error("Error updating GRN: " + error.message);
    } else {
      throw new Error("Error updating GRN: " + String(error));
    }
  } finally {
    connection.release();
  }
}