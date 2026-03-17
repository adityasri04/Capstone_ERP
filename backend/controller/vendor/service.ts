
import db from "../../utils/db";
import * as sql from "./sql";

interface VendorFormData {
  name_of_company: string;
  contact_person_1_name?: string;
  contact_person_1_mobile?: string;
  contact_person_1_email?: string;
  email?: string;
  whatsapp_number?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  gst_no?: string;
  msme_no?: string;
  supply_type?: string;
  payment_type?: string;
  rating?: number;
  reason_for_rating?: string;
  blacklist?: 'Yes' | 'No';
  reason_for_blacklisting?: string;
  bank_name?: string;
  account_no?: string;
  ifsc?: string;
  contacts?: {
    name?: string;
    email?: string;
    contact_number?: string;
    designation?: string;
    is_primary?: boolean;
  }[];
}

export async function get_all_vendors_service(status?: 'Pending' | 'Approved' | 'Rejected') {
  const baseSql = "SELECT vendor_id, name_of_company,contact_person_1_name, contact_person_1_mobile, email, approval_status,blacklist FROM vendors";
  if (status) {
    const sql = `${baseSql} WHERE approval_status = ?`;
    const [rows] = await db.query(sql, [status]);
    return rows;
  }
  const [rows] = await db.query(baseSql);
  return rows;
}

export async function get_vendor_by_id_service(id: number) {
  // Use a LEFT JOIN to fetch the vendor and their bank details together.
  const vendorQuery = `
    SELECT v.*, bd.bank_name, bd.bank_account_number, bd.ifsc_swift_code 
    FROM vendors v
    LEFT JOIN bank_details bd ON v.bank_details_id = bd.id
    WHERE v.vendor_id = ?
  `;
  const [rows] = await db.query(vendorQuery, [id]);
  const result = rows as any[];
  const vendor = result[0] || null;
  if (!vendor) return null;

  // Load contacts (if contacts table exists) and fall back to legacy fields
  let contacts: any[] = [];
  try {
    const [contactRows] = await db.query(sql.GET_VENDOR_CONTACTS, [id]);
    contacts = contactRows as any[];
  } catch (e) {
    contacts = [];
  }

  if (!contacts || contacts.length === 0) {
    contacts = [
      {
        name: vendor.contact_person_1_name || "",
        email: vendor.contact_person_1_email || "",
        contact_number: vendor.contact_person_1_mobile || "",
        designation: "",
        is_primary: 1,
      },
      {
        name: vendor.contact_person_2_name || "",
        email: vendor.contact_person_2_email || "",
        contact_number: vendor.contact_person_2_mobile || "",
        designation: "",
        is_primary: 0,
      },
    ].filter(c => c.name || c.email || c.contact_number);
  }

  (vendor as any).contacts = contacts;

  return vendor;
}

export async function create_vendor_service(data: VendorFormData) {
  const connection = await db.getConnection();
  try {
    // 1. Start the transaction
    await connection.beginTransaction();

    // 2. Insert the bank details into the `bank_details` table
    const bankSql = "INSERT INTO bank_details (bank_name, bank_account_number, ifsc_swift_code, entity_type) VALUES (?, ?, ?, ?)";
    const [bankResult] = await connection.query(bankSql, [
      data.bank_name,
      data.account_no,
      data.ifsc,
      'Vendor' // Set entity_type to 'Vendor'
    ]);

    // 3. Get the auto-generated ID from the new bank_details record
    const bankDetailsId = (bankResult as any).insertId;

    // 4. Insert the vendor details into the `vendors` table, including the new bank_details_id
    const vendorSql = `
      INSERT INTO vendors (
        name_of_company, contact_person_1_name, contact_person_1_mobile, 
        contact_person_1_email, email, whatsapp_number, address1, address2, city, state, gst_no, 
        supply_type, payment_type, msme_no, approval_status, blacklist, bank_details_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [vendorResult] = await connection.query(vendorSql, [
      data.name_of_company,
      data.contact_person_1_name || null,
      data.contact_person_1_mobile || null,
      data.contact_person_1_email || null,
      data.email || null,
      data.whatsapp_number || null,
      data.address1 || null,
      data.address2 || null,
      data.city || null,
      data.state || null,
      data.gst_no || null,
      data.supply_type || null,
      data.payment_type || null,
      data.msme_no || null,
      'Pending',
      'No',
      bankDetailsId // Store the foreign key
    ]);

    const vendorId = (vendorResult as any).insertId;

    // 6. Insert contacts if provided
    if (Array.isArray(data.contacts) && data.contacts.length > 0) {
      for (const [idx, c] of data.contacts.entries()) {
        await connection.query(sql.INSERT_VENDOR_CONTACT, [
          vendorId,
          c.name || null,
          c.email || null,
          c.contact_number || null,
          c.designation || null,
          c.is_primary ? 1 : idx === 0 ? 1 : 0, // first contact defaults to primary
        ]);
      }
    }

    // 5. If everything was successful, commit the transaction
    await connection.commit();
    return { success: true, message: "Vendor and bank details created successfully." };

  } catch (error) {
    // 6. If any step failed, roll back all changes
    await connection.rollback();
    console.error("Error during vendor creation transaction:", error);
    throw new Error("Failed to create vendor.");
  } finally {
    // 7. ALWAYS release the connection back to the pool
    connection.release();
  }
}


// Fix in service.ts
export async function updateVendorService(vendorId: number, data: VendorFormData) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // First, find the vendor to get their bank_details_id
    const [vendorRows] = await connection.query("SELECT bank_details_id FROM vendors WHERE vendor_id = ?", [vendorId]);
    const vendor = (vendorRows as any[])[0];

    if (!vendor) {
      throw new Error(`Vendor with ID ${vendorId} not found.`);
    }

    // Update the bank_details table if it exists
    if (vendor.bank_details_id) {
      const bankSql = "UPDATE bank_details SET bank_name = ?, bank_account_number = ?, ifsc_swift_code = ? WHERE id = ?";
      await connection.query(bankSql, [
        data.bank_name,
        data.account_no,
        data.ifsc,
        vendor.bank_details_id
      ]);
    }

    // Now, update the vendors table - REMOVE the affected rows check
    await connection.query(sql.UPDATE_VENDOR, [
      data.name_of_company,
      data.contact_person_1_name || null,
      data.contact_person_1_mobile || null,
      data.contact_person_1_email || null,
      null, // contact_person_2_name
      null, // contact_person_2_mobile
      null, // contact_person_2_email
      data.address1 || null,
      data.address2 || null, // Changed from null to use the field
      data.city || null,
      data.state || null,
      data.gst_no || null,
      data.whatsapp_number || null,
      data.email || null,
      data.supply_type || null,
      data.payment_type || null,
      null, // approval_status - unchanged
      null, // availability_status - unchanged
      data.rating || null,
      data.reason_for_rating || null,
      data.blacklist || null,
      data.reason_for_blacklisting || null,
      data.msme_no || null,
      vendorId
    ]);

    // Replace contacts if provided
    if (Array.isArray(data.contacts)) {
      await connection.query(sql.DELETE_VENDOR_CONTACTS, [vendorId]);
      for (const [idx, c] of data.contacts.entries()) {
        await connection.query(sql.INSERT_VENDOR_CONTACT, [
          vendorId,
          c.name || null,
          c.email || null,
          c.contact_number || null,
          c.designation || null,
          c.is_primary ? 1 : idx === 0 ? 1 : 0,
        ]);
      }
    }
    
    // Don't check for affected rows - it's okay if nothing changed
    await connection.commit();
    return { success: true, message: "Vendor updated successfully." };
    
  } catch (error) {
    await connection.rollback();
    console.error("Error during vendor update transaction:", error);
    throw new Error("Failed to update vendor.");
  } finally {
    connection.release();
  }
}

export async function delete_vendor_service(id: number) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Get the vendor's info needed for deleting related records
    const [vendorRows] = await connection.query(sql.GET_VENDOR_FOR_DELETE, [id]);
    const vendor = (vendorRows as any[])[0];

    if (!vendor) {
      throw new Error("Vendor not found.");
    }

    // 2. Delete all related records from child tables
    await connection.query(sql.DELETE_VENDOR_ITEMS, [id]);
    await connection.query(sql.DELETE_VENDOR_QUOTATIONS, [id]);
    await connection.query(sql.DELETE_VENDOR_LICENCES, [vendor.name_of_company]);
    
    // 3. Delete the main vendor record
    await connection.query(sql.DELETE_VENDOR, [id]);

    // 4. Delete the associated bank details
    if (vendor.bank_details_id) {
      await connection.query(sql.DELETE_BANK_DETAILS, [vendor.bank_details_id]);
    }

    // 5. If all deletions were successful, commit the transaction
    await connection.commit();
    return { success: true, message: "Vendor deleted successfully." };

  } catch (error) {
    // If any step failed, roll back all changes
    await connection.rollback();
    console.error("Error during vendor deletion transaction:", error);
    throw new Error("Failed to delete vendor.");
  } finally {
    // Always release the connection back to the pool
    connection.release();
  }
}

export async function approve_vendor_service(id: number) {
  const sql = "UPDATE vendors SET approval_status = 'Approved' WHERE vendor_id = ?";
  const [result] = await db.query(sql, [id]);
  return result;
}
