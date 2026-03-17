// backend/controller/contractors/service.ts

import db from "../../utils/db";
import * as sql from "./sql";
import { ContractorFormData, ContractorHistory } from "../../types/contractor";

export async function getAllContractorsService(status?: "Yes" | "No") {
  if (status) {
    const [rows] = await db.query(sql.GET_CONTRACTORS_BY_STATUS, [status]);
    return rows;
  }
  const [rows] = await db.query(sql.GET_ALL_CONTRACTORS);
  return rows;
}

export async function getContractorByIdService(id: number) {
  const [rows] = await db.query(sql.GET_CONTRACTOR_BY_ID, [id]);
  return (rows as any[])[0] || null;
}

export async function createContractorService(data: ContractorFormData) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const bankSql =
      "INSERT INTO bank_details (bank_name, bank_account_number, ifsc_swift_code, entity_type) VALUES (?, ?, ?, 'Contractor')";
    const [bankResult] = await connection.query(bankSql, [
      data.bank_name,
      data.bank_account_number,
      data.ifsc_swift_code,
    ]);
    const bankDetailsId = (bankResult as any).insertId;

    await connection.query(sql.CREATE_CONTRACTOR, [
      data.contractor_name,
      data.type_of_contractor || null,
      data.contact_person || null,
      data.contact_no || null,
      data.email_id || null,
      data.address || null,
      data.contract_number || null,
      data.contract_start_date || null,
      data.contract_end_date || null,
      data.work || null,
      data.payment_terms || null,
      data.rate || null,
      bankDetailsId,
      "No", // Default approve_contractor status
    ]);

    await connection.commit();
    return { success: true, message: "Contractor created successfully." };
  } catch (error) {
    await connection.rollback();
    console.error("Error creating contractor:", error);
    throw new Error("Failed to create contractor.");
  } finally {
    connection.release();
  }
}

export async function updateContractorService(
  id: number,
  data: ContractorFormData
) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [contractorRows] = await connection.query(
      "SELECT bank_details_id FROM contractors WHERE contractor_id = ?",
      [id]
    );
    const contractor = (contractorRows as any[])[0];

    if (!contractor) {
      throw new Error("Contractor not found");
    }

    if (contractor.bank_details_id) {
      const bankSql =
        "UPDATE bank_details SET bank_name = ?, bank_account_number = ?, ifsc_swift_code = ? WHERE id = ?";
      await connection.query(bankSql, [
        data.bank_name,
        data.bank_account_number,
        data.ifsc_swift_code,
        contractor.bank_details_id,
      ]);
    }

    const startDate = data.contract_start_date
      ? new Date(data.contract_start_date).toISOString().split("T")[0]
      : null;

    const endDate = data.contract_end_date
      ? new Date(data.contract_end_date).toISOString().split("T")[0]
      : null;

    await connection.query(sql.UPDATE_CONTRACTOR, [
      data.contractor_name,
      data.type_of_contractor,
      data.contact_person,
      data.contact_no,
      data.email_id,
      data.address,
      data.contract_number,
      startDate,
      endDate,
      data.work,
      data.payment_terms,
      data.rate,
      id,
    ]);

    await connection.commit();
    return { success: true, message: "Contractor updated successfully." };
  } catch (error) {
    await connection.rollback();
    console.error("Error updating contractor:", error);
    throw new Error("Failed to update contractor.");
  } finally {
    connection.release();
  }
}

export async function approveContractorService(id: number) {
  const [result] = await db.query(sql.APPROVE_CONTRACTOR, [id]);
  return result;
}

export async function deleteContractorService(id: number) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Get contractor details before deleting
    const [contractorRows]: any = await connection.query(
      sql.GET_CONTRACTOR_BY_ID,
      [id]
    );
    const contractor = contractorRows[0];

    if (!contractor) {
      throw new Error("Contractor not found");
    }

    const { bank_details_id, contractor_name } = contractor;

    // 2. Delete from contractor_history
    await connection.query(sql.DELETE_CONTRACTOR_HISTORY_BY_ID, [id]);

    // 3. Delete from license
    await connection.query(sql.DELETE_LICENSES_BY_CONTRACTOR_NAME, [
      contractor_name,
    ]);

    // 4. Delete from contractors table
    await connection.query(sql.DELETE_CONTRACTOR, [id]);

    // 5. Delete from bank_details table
    if (bank_details_id) {
      await connection.query(sql.DELETE_BANK_DETAILS_BY_ID, [bank_details_id]);
    }

    await connection.commit();
    return { success: true, message: "Contractor deleted successfully." };
  } catch (error) {
    await connection.rollback();
    console.error("Error deleting contractor:", error);
    throw new Error("Failed to delete contractor.");
  } finally {
    connection.release();
  }
}

// --- History service functions ---
export async function getHistoryForContractorService(contractorId: number) {
  const [rows] = await db.query(sql.GET_HISTORY_BY_CONTRACTOR_ID, [
    contractorId,
  ]);
  return rows;
}

export async function addHistoryRecordService(
  contractorId: number,
  data: ContractorHistory
) {
  const [result] = await db.query(sql.ADD_HISTORY_RECORD, [
    contractorId,
    data.work,
    data.uom,
    data.rate_of_work,
    data.total_price,
    data.contract_start_date,
    data.contract_end_date,
    data.status,
  ]);
  return result;
}
