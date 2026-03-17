// FILE: backend/controller/licences/service.ts

import db from "../../utils/db";
import * as sql from "./sql";
import { LicenceFormData } from "../../types/licence";

/**
 * Fetches all licences for a specific entity (vendor or contractor).
 */
export async function getLicencesForHolderService(holderId: number, holderType: 'Vendor' | 'Contractor') {
  const nameQuery = holderType === 'Vendor' ? sql.GET_VENDOR_NAME_BY_ID : sql.GET_CONTRACTOR_NAME_BY_ID;
  
  const [holderResult] = await db.query(nameQuery, [holderId]);
  const holder = (holderResult as any[])[0];
  if (!holder) {
    return [];
  }

  const [licenceRows] = await db.query(sql.GET_LICENCES_BY_HOLDER, [holder.name, holderType]);
  return licenceRows;
}

/**
 * Creates a new licence for an entity (vendor or contractor).
 */
export async function createLicenceForHolderService(holderId: number, holderType: 'Vendor' | 'Contractor', data: LicenceFormData) {
  const nameQuery = holderType === 'Vendor' ? sql.GET_VENDOR_NAME_BY_ID : sql.GET_CONTRACTOR_NAME_BY_ID;

  const [holderResult] = await db.query(nameQuery, [holderId]);
  const holder = (holderResult as any[])[0];

  if (!holder) {
    throw new Error(`${holderType} with ID '${holderId}' not found.`);
  }

  const [createResult] = await db.query(sql.CREATE_LICENCE, [
    data.certificate_name,
    data.certificate_number,
    holderType,
    holder.name, // Auto-filled holder_name
  ]);

  return createResult;
}

