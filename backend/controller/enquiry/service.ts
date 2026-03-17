// backend/controller/enquiry/service.ts

import db from "../../utils/db";
import * as sql from "./sql";
import { Enquiry, EnquiryItem } from "../../types/enquiry"; 

export async function getAllEnquiriesService() {
    const [rows] = await db.query(sql.GET_ALL_ENQUIRIES);
    return rows;
}

export async function getEnquiryByIdService(id: number) {
    const [enquiryRows]: any = await db.query(sql.GET_ENQUIRY_BY_ID, [id]);
    if (enquiryRows.length === 0) {
        return null;
    }
    const enquiry = enquiryRows[0];
    const [itemRows] = await db.query(sql.GET_ENQUIRY_ITEMS_BY_ENQUIRY_ID, [id]);
    
    return { ...enquiry, items: itemRows };
}

export async function createEnquiryService(data: Enquiry) {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const { customer_name, dealer_name, end_customer_name, company_name, contact_number, email_id, address } = data;

        const [enquiryResult]: any = await connection.query(sql.CREATE_ENQUIRY, [
            customer_name,
            dealer_name || null,
            end_customer_name || null,
            company_name,
            contact_number,
            email_id,
            address
        ]);
        const enquiryId = enquiryResult.insertId;

        await connection.commit();
        return { success: true, enquiryId };
    } catch (error) {
        await connection.rollback();
        console.error("Error creating enquiry:", error);
        throw new Error("Failed to create enquiry.");
    } finally {
        connection.release();
    }
}

export async function updateEnquiryStatusService(id: number, status: 'new' | 'closed' | 'contacted') {
    const [result] = await db.query(sql.UPDATE_ENQUIRY_STATUS, [status, id]);
    return result;
}

/**
 * Adds a new item to an existing enquiry.
 * @param enquiryId - The ID of the enquiry to add the item to.
 * @param itemData - The data for the new item, including name and quantity.
 */
export async function addItemToEnquiryService(enquiryId: number, itemData: { item_name: string; quantity: number }) {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Fetch the full details of the item from the item_master table
        const [itemDetailsRows]: any = await connection.query(sql.GET_ITEM_DETAILS_BY_NAME, [itemData.item_name]);
        if (itemDetailsRows.length === 0) {
            throw new Error(`Item "${itemData.item_name}" not found in item master.`);
        }
        const itemDetails = itemDetailsRows[0];

        // 2. Add the new item to the crm_enquiry_items table
        await connection.query(sql.ADD_ENQUIRY_ITEM, [
            enquiryId,
            itemDetails.item_description,
            itemData.quantity,
            itemDetails.hsn_code,
            itemDetails.model_no,
            itemDetails.specification
        ]);

        await connection.commit();
        return { success: true, message: "Item added to enquiry successfully." };
    } catch (error) {
        await connection.rollback();
        console.error("Error adding item to enquiry:", error);
        throw new Error("Failed to add item to enquiry.");
    } finally {
        connection.release();
    }
}


// --- Helper Services ---

export async function getCustomerDetailsByNameService(name: string) {
    const [rows] = await db.query(sql.GET_CUSTOMER_DETAILS_BY_NAME, [name]);
    return (rows as any[])[0] || null;
}

export async function searchItemsService(searchTerm: string) {
    const [rows] = await db.query(sql.SEARCH_ITEMS, [`%${searchTerm}%`]);
    return rows;
}

export async function deleteEnquiryItemService(enquiryId: number, itemId: number) {
  const [result] = await db.query(sql.DELETE_ENQUIRY_ITEM, [itemId, enquiryId]);
  return result;
}

export async function updateEnquiryService(id: number, data: any) {
  const { customer_name, dealer_name, end_customer_name, company_name, contact_number, email_id, address } = data;
  const [result] = await db.query(sql.UPDATE_ENQUIRY, [
    customer_name,
    dealer_name || null,
    end_customer_name || null,
    company_name,
    contact_number,
    email_id,
    address,
    id
  ]);
  return result;
}

export async function getClosedEnquiriesService() {
    const [rows] = await db.query(sql.GET_CLOSED_ENQUIRIES);
    return rows;
}

export async function deleteEnquiryService(id: number) {
  const [result] = await db.query(sql.DELETE_ENQUIRY, [id]);
  return result;
}

export async function getEnquiryItemByIdService(enquiryId: number, itemId: number) {
  const [rows]: any = await db.query(sql.GET_ENQUIRY_ITEM_BY_ID, [itemId, enquiryId]);
  return rows[0] || null;
}

/**
 * Updates the details of a single item within an enquiry.
 */
export async function updateEnquiryItemService(enquiryId: number, itemId: number, data: any) {
  const [result] = await db.query(sql.UPDATE_ENQUIRY_ITEM, [
    data.item_description,
    data.quantity,
    data.hsn_code,
    data.model_no,
    data.specification,
    itemId,
    enquiryId,
  ]);
  return result;
}
