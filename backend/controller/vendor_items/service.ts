import db from "../../utils/db";
import * as sql from "./sql";
import { ItemFormData } from "../../types/vendor_items";

/**
 * Fetches all items for a specific vendor.
 */
export async function getItemsForVendorService(vendorId: number) {
  const [rows] = await db.query(sql.GET_ITEMS_BY_VENDOR_ID, [vendorId]);
  return rows;
}

/**
 * Creates a new item for a vendor, auto-filling details from the item_master table.
 */
export async function createItemForVendorService(vendorId: number, data: ItemFormData) {
  // 1. Get auto-filled details from the item_master table
  const [masterResult] = await db.query(sql.GET_ITEM_DETAILS_FROM_MASTER, [data.item_code]);
  const masterDetails = (masterResult as any[])[0];

  if (!masterDetails) {
    throw new Error(`Item with code '${data.item_code}' not found in item master.`);
  }

  // 2. Combine form data with master data and insert into the item table
  const [createResult] = await db.query(sql.CREATE_ITEM_FOR_VENDOR, [
    data.item_code,
    masterDetails.item_name,
    masterDetails.purchase_rate,
    masterDetails.item_category,
    data.moq,
    masterDetails.unit_of_measurement,
    data.item_quality,
    data.date_of_purchase || null, // Use date or null if not provided
    vendorId,
  ]);

  return createResult;
}
