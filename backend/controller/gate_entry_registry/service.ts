import db from "../../utils/db";
import * as sql from "./sql";

export const createGateEntryService = async (data: any) => {
    try {
        const result = await db.query(sql.CREATE_GATE_ENTRY, [
            data.entry_id,
            data.entry_type,
            data.entry_date,
            data.entry_time,
            data.employee_name,
            data.id_type,
            data.id_number,
            data.contact_number || null,
            data.purpose_of_visit || null,
            data.department_to_visit || null,
            data.authorized_by || null,
            data.gate_pass_no || null,
            data.status || 'active',
            data.pass_issued || 'pending',
            data.remarks || null,
            data.created_by || null,
            data.updated_by || null
        ]) as any;

        return {
            id: result.insertId,
            ...data
        };
    } catch (error) {
        console.error("Error creating gate entry:", error);
        throw error;
    }
};

export const getAllGateEntriesService = async () => {
    try {
        const [rows] = await db.query(sql.GET_ALL_GATE_ENTRIES) as any;
        return rows;
    } catch (error) {
        console.error("Error fetching gate entries:", error);
        throw error;
    }
};

export const getGateEntryByIdService = async (id: number) => {
    try {
        const [rows] = await db.query(sql.GET_GATE_ENTRY_BY_ID, [id]) as any;
        return rows[0];
    } catch (error) {
        console.error("Error fetching gate entry by ID:", error);
        throw error;
    }
};

export const updateGateEntryService = async (id: number, data: any) => {
    try {
        const result = await db.query(sql.UPDATE_GATE_ENTRY, [
            data.entry_id,
            data.entry_type,
            data.entry_date,
            data.entry_time,
            data.employee_name,
            data.id_type,
            data.id_number,
            data.contact_number || null,
            data.purpose_of_visit || null,
            data.department_to_visit || null,
            data.authorized_by || null,
            data.gate_pass_no || null,
            data.status || 'active',
            data.pass_issued || 'pending',
            data.remarks || null,
            data.updated_by || null,
            id
        ]) as any;

        return {
            id,
            ...data,
            affectedRows: result.affectedRows
        };
    } catch (error) {
        console.error("Error updating gate entry:", error);
        throw error;
    }
};

export const deleteGateEntryService = async (id: number) => {
    try {
        const result = await db.query(sql.DELETE_GATE_ENTRY, [id]) as any;
        return {
            id,
            affectedRows: result.affectedRows
        };
    } catch (error) {
        console.error("Error deleting gate entry:", error);
        throw error;
    }
};

export const getGateEntriesByStatusService = async (status: string) => {
    try {
        const [rows] = await db.query(sql.GET_GATE_ENTRIES_BY_STATUS, [status]) as any;
        return rows;
    } catch (error) {
        console.error("Error fetching gate entries by status:", error);
        throw error;
    }
};

export const getGateEntriesByEntryTypeService = async (entryType: string) => {
    try {
        const [rows] = await db.query(sql.GET_GATE_ENTRIES_BY_ENTRY_TYPE, [entryType]) as any;
        return rows;
    } catch (error) {
        console.error("Error fetching gate entries by entry type:", error);
        throw error;
    }
};

export const searchGateEntriesService = async (searchTerm: string) => {
    try {
        const searchPattern = `%${searchTerm}%`;
        const [rows] = await db.query(sql.SEARCH_GATE_ENTRIES, [
            searchPattern,
            searchPattern,
            searchPattern,
            searchPattern
        ]) as any;
        return rows;
    } catch (error) {
        console.error("Error searching gate entries:", error);
        throw error;
    }
};
