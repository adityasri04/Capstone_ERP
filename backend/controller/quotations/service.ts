// backend/controller/quotations/service.ts

import db from "../../utils/db";
import * as sql from "./sql";
import { getEnquiryByIdService } from "../enquiry/service"; // Reusing enquiry service

export async function getAllQuotationsService() {
    const [rows] = await db.query(sql.GET_ALL_QUOTATIONS);
    return rows;
}

export async function getQuotationByIdService(id: number) {
    const [quotationRows]: any = await db.query(sql.GET_QUOTATION_BY_ID, [id]);
    if (quotationRows.length === 0) return null;
    
    const quotation = quotationRows[0];
    const [itemRows] = await db.query(sql.GET_QUOTATION_ITEMS_BY_ID, [id]);
    
    return { ...quotation, items: itemRows };
}

// Update the createQuotationService function to include total and gst
export async function createQuotationService(data: any) {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        let enquiryDetails: any = {};
        // If an enquiry_id is provided, fetch its details to pre-fill the quotation
        if (data.enquiry_id) {
            enquiryDetails = await getEnquiryByIdService(data.enquiry_id);
            if (!enquiryDetails) throw new Error("Enquiry not found.");
        }

        const quotationData = {
            ...enquiryDetails, // Pre-fill with enquiry data
            ...data,           // Overwrite with any new data from the form
        };

        // Default to 0 for total and GST if not provided
        const total = 0; // Will be updated after adding items
        const gst = quotationData.gst || 0;

        const [result]: any = await connection.query(sql.CREATE_QUOTATION, [
            quotationData.enquiry_id || null,
            quotationData.customer_name,
            quotationData.dealer_name || null,
            quotationData.end_customer_name || null,
            quotationData.quotation_date,
            quotationData.validity,
            'on-hold', // Default status
            quotationData.contact_number,
            quotationData.address,
            quotationData.email_id,
            quotationData.reference,
            quotationData.delivery_schedule,
            quotationData.payment_terms,
            quotationData.transportation,
            quotationData.warranty_period,
            total,  // Initial total is 0
            gst     // GST rate from form or default 0
        ]);

        const quotationId = result.insertId;

        // If converting from an enquiry, copy its items to the new quotation
        if (data.enquiry_id && enquiryDetails.items) {
            let calculatedTotal = 0;
            
            for (const item of enquiryDetails.items) {
                const rate = item.rate || 0;
                const quantity = item.quantity || 0;
                const totalAmount = rate * quantity;
                
                await connection.query(sql.ADD_QUOTATION_ITEM, [
                    quotationId,
                    item.item_description,
                    item.quantity,
                    item.hsn_code,
                    rate,
                    totalAmount
                ]);
                
                calculatedTotal += totalAmount;
            }
            
            // Update the total in the quotation
            if (calculatedTotal > 0) {
                await connection.query(sql.UPDATE_QUOTATION_TOTAL, [quotationId, quotationId]);
            }
        }

        await connection.commit();
        return { success: true, quotationId };

    } catch (error) {
        await connection.rollback();
        console.error("Error creating quotation:", error);
        throw new Error("Failed to create quotation.");
    } finally {
        connection.release();
    }
}

export async function updateQuotationStatusService(id: number, status: 'accepted' | 'rejected' | 'on-hold') {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        
        // Update the quotation status
        await connection.query(sql.UPDATE_QUOTATION_STATUS, [status, id]);
        
        // If status is 'accepted', create a sales order (if not already created)
        if (status === 'accepted') {
            // Check if sales order already exists for this quotation
            const [existingSalesOrder]: any = await connection.query(
                'SELECT sales_closed_order_id FROM sales_closed_order WHERE quotation_id = ?',
                [id]
            );
            
            if (existingSalesOrder.length === 0) {
                await createSalesOrderFromQuotation(connection, id);
            } else {
                console.log(`Sales order already exists for quotation ${id}: ${existingSalesOrder[0].sales_closed_order_id}`);
            }
        }
        
        await connection.commit();
        return { success: true, message: `Quotation status updated to ${status}` };
    } catch (error) {
        await connection.rollback();
        console.error("Error updating quotation status:", error);
        throw new Error(`Failed to update quotation status to ${status}.`);
    } finally {
        connection.release();
    }
}

async function createSalesOrderFromQuotation(connection: any, quotationId: number) {
    try {
        // Get quotation details
        const [quotationRows]: any = await connection.query(sql.GET_QUOTATION_BY_ID, [quotationId]);
        if (quotationRows.length === 0) {
            throw new Error("Quotation not found");
        }
        const quotation = quotationRows[0];
        
        // Get quotation items
        const [itemRows] = await connection.query(sql.GET_QUOTATION_ITEMS_BY_ID, [quotationId]);
        
        // Create sales order
        const [salesOrderResult]: any = await connection.query(`
            INSERT INTO sales_closed_order (
                customer_name,
                proposed_delivery_date,
                delivery_challan,
                payment_method,
                delivery_by,
                date,
                address,
                price_basis,
                delivery_schedule,
                payment_terms,
                transportation,
                warranty_period,
                status,
                quotation_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'sales', ?)
        `, [
            quotation.customer_name,
            quotation.quotation_date, // Use quotation date as proposed delivery date
            null, // delivery_challan
            null, // payment_method
            null, // delivery_by
            new Date(), // current date
            quotation.address,
            null, // price_basis
            quotation.delivery_schedule,
            quotation.payment_terms,
            quotation.transportation,
            quotation.warranty_period,
            quotationId // reference to original quotation
        ]);
        
        const salesOrderId = salesOrderResult.insertId;
        
        // Copy quotation items to sales order items
        if (itemRows && itemRows.length > 0) {
            for (let i = 0; i < itemRows.length; i++) {
                const item = itemRows[i];
                await connection.query(`
                    INSERT INTO sc_orders_list (
                        sales_order_id,
                        sr_no,
                        hsn_code,
                        product_name,
                        batch_no,
                        quantity,
                        mrp,
                        rate,
                        amount
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                `, [
                    salesOrderId,
                    i + 1, // sr_no (serial number)
                    item.hsn_code || '',
                    item.item_description, // map item_description to product_name
                    '', // batch_no (empty for now)
                    item.quantity || 0,
                    item.rate || 0, // mrp same as rate for now
                    item.rate || 0,
                    0, // sgst (0 for now, can be calculated later)
                    0, // cgst (0 for now, can be calculated later)
                    0, // igst (0 for now, can be calculated later)
                    0, // total_gst_amount (0 for now, can be calculated later)
                    item.total_amount || 0 // amount
                ]);
            }
        }
        
        console.log(`Sales order ${salesOrderId} created from quotation ${quotationId}`);
        return salesOrderId;
    } catch (error) {
        console.error("Error creating sales order from quotation:", error);
        throw error;
    }
}

// export async function addItemToQuotationService(quotationId: number, itemData: any) {
//    const connection = await db.getConnection();
//     try {
//         await connection.beginTransaction();

//         // 1. Fetch the full details of the item from the item_master table
//         const [itemDetailsRows]: any = await connection.query(sql.GET_ITEM_DETAILS_BY_NAME, [itemData.item_name]);
//         if (itemDetailsRows.length === 0) {
//             throw new Error(`Item "${itemData.item_name}" not found in item master.`);
//         }
//         const itemDetails = itemDetailsRows[0];

//         // 2. Add the new item to the crm_enquiry_items table
//         await connection.query(sql.ADD_QUOTATION_ITEM, [
//             quotationId,
//             itemDetails.item_description,
//             itemData.quantity,
//             itemDetails.hsn_code,
//             itemDetails.rate,
//             itemDetails.total_amount
//         ]);

//         await connection.commit();
//         return { success: true, message: "Item added to quotation successfully." };
//     } catch (error) {
//         await connection.rollback();
//         console.error("Error adding item to quotation:", error);
//         throw new Error("Failed to add item to quotation.");
//     } finally {
//         connection.release();
//     }
// }

// export async function deleteQuotationItemService(quotationId: number, itemId: number) {
//     const [result] = await db.query(sql.DELETE_QUOTATION_ITEM, [itemId, quotationId]);
//     return result;
// }

export async function deleteQuotationService(id: number) {
  const [result] = await db.query(sql.DELETE_QUOTATION, [id]);
  return result;
}

// Update the updateQuotationService function to include total and gst
export async function updateQuotationService(id: number, data: any) {
  const { customer_name, dealer_name, end_customer_name, quotation_date, validity, contact_number, address, email_id, reference, delivery_schedule, payment_terms, transportation, warranty_period, gst } = data;
  const [result] = await db.query(sql.UPDATE_QUOTATION, [
    customer_name,
    dealer_name || null,
    end_customer_name || null,
    quotation_date,
    validity,
    contact_number,
    address,
    email_id,
    reference,
    delivery_schedule,
    payment_terms,
    transportation,
    warranty_period,
    gst || 0,
    id
  ]);
  return result;
}


export async function getQuotationItemByIdService(quotationId: number, itemId: number) {
  const [rows]: any = await db.query(sql.GET_QUOTATION_ITEM_BY_ID, [itemId, quotationId]);
  return rows[0] || null;
}

// export async function updateQuotationItemService(quotationId: number, itemId: number, data: any) {
//   const [result] = await db.query(sql.UPDATE_QUOTATION_ITEM, [
//     data.item_description,
//     data.quantity,
//     data.hsn_code,
//     data.rate,
//     data.total_amount,
//     itemId,
//     quotationId,
//   ]);
//   return result;
// }

export async function getQuotationWithSalesOrderInfo(quotationId: number) {
  try {
    const quotation = await getQuotationByIdService(quotationId);
    if (!quotation) return null;
    
    // Check if this quotation has been converted to a sales order
    const [salesOrderRows]: any = await db.query(
      'SELECT sales_closed_order_id, status FROM sales_closed_order WHERE quotation_id = ?',
      [quotationId]
    );
    
    return {
      ...quotation,
      salesOrder: salesOrderRows.length > 0 ? salesOrderRows[0] : null
    };
  } catch (error) {
    console.error("Error getting quotation with sales order info:", error);
    throw error;
  }
}

// Update addItemToQuotationService to recalculate the total after adding an item
export async function addItemToQuotationService(quotationId: number, itemData: any) {
   const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Fetch the full details of the item from the item_master table
        const [itemDetailsRows]: any = await connection.query(sql.GET_ITEM_DETAILS_BY_NAME, [itemData.item_name]);
        if (itemDetailsRows.length === 0) {
            throw new Error(`Item "${itemData.item_name}" not found in item master.`);
        }
        const itemDetails = itemDetailsRows[0];
        
        // Calculate the total amount for this item
        const rate = itemDetails.price || 0;
        const quantity = itemData.quantity || 0;
        const totalAmount = rate * quantity;

        // 2. Add the new item to the crm_quotation_items table
        await connection.query(sql.ADD_QUOTATION_ITEM, [
            quotationId,
            itemDetails.item_description,
            quantity,
            itemDetails.hsn_code,
            rate,
            totalAmount
        ]);

        // 3. Update the total in the quotations table
        await connection.query(sql.UPDATE_QUOTATION_TOTAL, [quotationId, quotationId]);

        await connection.commit();
        return { success: true, message: "Item added to quotation successfully." };
    } catch (error) {
        await connection.rollback();
        console.error("Error adding item to quotation:", error);
        throw new Error("Failed to add item to quotation.");
    } finally {
        connection.release();
    }
}

// Update deleteQuotationItemService to recalculate the total after deleting an item
export async function deleteQuotationItemService(quotationId: number, itemId: number) {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        
        // Delete the item
        await connection.query(sql.DELETE_QUOTATION_ITEM, [itemId, quotationId]);
        
        // Update the total in the quotations table
        await connection.query(sql.UPDATE_QUOTATION_TOTAL, [quotationId, quotationId]);
        
        await connection.commit();
        return { success: true, message: "Item deleted from quotation successfully." };
    } catch (error) {
        await connection.rollback();
        console.error("Error deleting item from quotation:", error);
        throw error;
    } finally {
        connection.release();
    }
}

// Update updateQuotationItemService to recalculate the total after updating an item
export async function updateQuotationItemService(quotationId: number, itemId: number, data: any) {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        
        // Calculate the total amount for this item
        const rate = data.rate || 0;
        const quantity = data.quantity || 0;
        const totalAmount = rate * quantity;
        
        // Update the item
        await connection.query(sql.UPDATE_QUOTATION_ITEM, [
            data.item_description,
            quantity,
            data.hsn_code,
            rate,
            totalAmount,
            itemId,
            quotationId,
        ]);
        
        // Update the total in the quotations table
        await connection.query(sql.UPDATE_QUOTATION_TOTAL, [quotationId, quotationId]);
        
        await connection.commit();
        return { success: true, message: "Item updated successfully." };
    } catch (error) {
        await connection.rollback();
        console.error("Error updating quotation item:", error);
        throw error;
    } finally {
        connection.release();
    }
}

// Add new function to update just the GST rate
export async function updateQuotationGstService(id: number, gst: number) {
    try {
        await db.query(sql.UPDATE_QUOTATION_GST, [gst, id]);
        return { success: true, message: "GST rate updated successfully." };
    } catch (error) {
        console.error("Error updating GST rate:", error);
        throw error;
    }
}