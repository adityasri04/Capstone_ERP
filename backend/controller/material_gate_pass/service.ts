import db from "../../utils/db";
import * as sql from "./sql";

const formatDate = (dateString: string) => {
    if (!dateString) return null;
    try {
        const date = new Date(dateString);
        return date.toISOString().slice(0, 10); // YYYY-MM-DD format
    } catch (error) {
        console.error("Error formatting date:", error);
        return null;
    }
};

const formatTime = (timeString: string) => {
    if (!timeString) return null;
    try {
        // If timeString is in HH:MM format, convert to HH:MM:SS
        if (timeString.length === 5) {
            return `${timeString}:00`;
        }
        return timeString;
    } catch (error) {
        console.error("Error formatting time:", error);
        return null;
    }
};

export const createMaterialGatePassService = async (data: any) => {
    try {
        const [result] = await db.query(sql.CREATE_MATERIAL_GATE_PASS, [
            data.pass_id,
            data.pass_type,
            formatDate(data.pass_date),
            formatTime(data.pass_time),
            data.material_description || null,
            data.quantity || null,
            data.unit || null,
            data.vehicle_no || null,
            data.vendor_customer_name || null,
            data.vendor_customer_type || 'vendor',
            data.approved_by || null,
            data.status || 'open',
            data.remarks || null,
            data.created_by || null,
            data.updated_by || null
        ]) as any;

        return {
            id: result.insertId,
            ...data
        };
    } catch (error) {
        console.error("Error creating material gate pass:", error);
        throw error;
    }
};

export const getAllMaterialGatePassesService = async () => {
    try {
        const [rows] = await db.query(sql.GET_ALL_MATERIAL_GATE_PASSES) as any;
        return rows;
    } catch (error) {
        console.error("Error fetching material gate passes:", error);
        throw error;
    }
};

export const getMaterialGatePassByIdService = async (id: number) => {
    try {
        const [rows] = await db.query(sql.GET_MATERIAL_GATE_PASS_BY_ID, [id]) as any;
        return rows[0];
    } catch (error) {
        console.error("Error fetching material gate pass by ID:", error);
        throw error;
    }
};

export const updateMaterialGatePassService = async (id: number, data: any) => {
    try {
        const [result] = await db.query(sql.UPDATE_MATERIAL_GATE_PASS, [
            data.pass_id,
            data.pass_type,
            formatDate(data.pass_date),
            formatTime(data.pass_time),
            data.material_description || null,
            data.quantity || null,
            data.unit || null,
            data.vehicle_no || null,
            data.vendor_customer_name || null,
            data.vendor_customer_type || 'vendor',
            data.approved_by || null,
            data.status || 'open',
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
        console.error("Error updating material gate pass:", error);
        throw error;
    }
};

export const deleteMaterialGatePassService = async (id: number) => {
    try {
        const [result] = await db.query(sql.DELETE_MATERIAL_GATE_PASS, [id]) as any;
        return {
            id,
            affectedRows: result.affectedRows
        };
    } catch (error) {
        console.error("Error deleting material gate pass:", error);
        throw error;
    }
};

export const getMaterialGatePassesByStatusService = async (status: string) => {
    try {
        const [rows] = await db.query(sql.GET_MATERIAL_GATE_PASSES_BY_STATUS, [status]) as any;
        return rows;
    } catch (error) {
        console.error("Error fetching material gate passes by status:", error);
        throw error;
    }
};

export const getMaterialGatePassesByPassTypeService = async (passType: string) => {
    try {
        const [rows] = await db.query(sql.GET_MATERIAL_GATE_PASSES_BY_PASS_TYPE, [passType]) as any;
        return rows;
    } catch (error) {
        console.error("Error fetching material gate passes by pass type:", error);
        throw error;
    }
};

export const searchMaterialGatePassesService = async (searchTerm: string) => {
    try {
        const searchPattern = `%${searchTerm}%`;
        const [rows] = await db.query(sql.SEARCH_MATERIAL_GATE_PASSES, [
            searchPattern,
            searchPattern,
            searchPattern,
            searchPattern
        ]) as any;
        return rows;
    } catch (error) {
        console.error("Error searching material gate passes:", error);
        throw error;
    }
};
