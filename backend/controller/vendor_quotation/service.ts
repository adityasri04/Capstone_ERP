import db from "../../utils/db";
import * as sql from "./sql";

// This interface represents the data from your AddQuotationForm
interface QuotationFormData {
  quotation_no: string;
  issue_date: string; // Dates come as strings from JSON
  validity: string;
  address: string;
  city: string;
  pin: string;
  item_name: string;
  quantity: number;
} 

/**
 * Fetches all quotations for a specific vendor.
 * @param vendorId The ID of the vendor.
 */
export async function getQuotationsForVendorService(vendorId: number) {
  const [rows] = await db.query(sql.GET_QUOTATIONS_BY_VENDOR_ID, [vendorId]);
  return rows;
}

/**
 * Creates a new quotation and links it to a specific vendor.
 * @param vendorId The ID of the vendor this quotation belongs to.
 * @param data The quotation data from the form.
 */
export async function createQuotationForVendorService(vendorId: number, data: QuotationFormData) {
  const [result] = await db.query(sql.CREATE_QUOTATION_FOR_VENDOR, [
    data.quotation_no,
    data.issue_date,
    data.validity,
    vendorId, // Use the vendorId from the URL, not the form
    data.address,
    data.city,
    data.pin,
    data.item_name,
    data.quantity,
  ]);
  return result;
}

/**
 * Updates an existing quotation.
 * @param vendorId The ID of the vendor to ensure the quotation belongs to them.
 * @param quotationId The ID of the quotation to update.
 * @param data The updated quotation data.
 */
export async function updateQuotationService(vendorId: number, quotationId: number, data: QuotationFormData) {
  const [result] = await db.query(sql.UPDATE_QUOTATION, [
    data.quotation_no,
    data.issue_date,
    data.validity,
    data.address,
    data.city,
    data.pin,
    data.item_name,
    data.quantity,
    quotationId,
    vendorId, // Security check to ensure you can't update another vendor's quotation
  ]);
  return result;
}