import db from "../../utils/db";
import {
  CREATE_VISITOR_RECORD,
  GET_ALL_VISITOR_RECORDS,
  GET_VISITOR_RECORD_BY_ID,
  GET_VISITOR_RECORD_BY_VISITOR_ID,
  UPDATE_VISITOR_RECORD,
  DELETE_VISITOR_RECORD,
  GET_VISITOR_RECORDS_BY_STATUS,
  GET_VISITOR_RECORDS_BY_TYPE,
  GET_ACTIVE_VISITORS,
  GET_VISITOR_RECORDS_BY_DATE_RANGE,
  SEARCH_VISITOR_RECORDS
} from "./sql";

export interface VisitorRecord {
  id?: number;
  visitor_id: string;
  visitor_name: string;
  contact_no?: string;
  purpose_of_visit?: string;
  department_to_visit?: string;
  authorized_by?: string;
  gate_pass_no?: string;
  entry_date?: string;
  entry_time?: string;
  exit_date?: string;
  exit_time?: string;
  pass_issued?: 'pending' | 'approved' | 'rejected';
  visitor_type?: 'staff_visitor' | 'labour' | 'guest';
  status?: 'active' | 'completed' | 'cancelled';
  remarks?: string;
  created_at?: string;
  updated_at?: string;
  created_by?: number;
  updated_by?: number;
}

export async function createVisitorRecord(visitorData: VisitorRecord): Promise<any> {
  try {
    console.log("[Service] Creating visitor record:", visitorData);
    
    const {
      visitor_id,
      visitor_name,
      contact_no,
      purpose_of_visit,
      department_to_visit,
      authorized_by,
      gate_pass_no,
      entry_date,
      entry_time,
      exit_time,
      pass_issued,
      visitor_type,
      status,
      remarks,
      created_by,
      updated_by
    } = visitorData;

    const [result] = await db.query(CREATE_VISITOR_RECORD, [
      visitor_id,
      visitor_name,
      contact_no || null,
      purpose_of_visit || null,
      department_to_visit || null,
      authorized_by || null,
      gate_pass_no || null,
      entry_date || null,
      entry_time || null,
      exit_time || null,
      pass_issued || 'pending',
      visitor_type || 'staff_visitor',
      status || 'active',
      remarks || null,
      created_by || null,
      updated_by || null
    ]);

    console.log("[Service] Visitor record created successfully:", result);
    return result;
  } catch (error) {
    console.error("Error in createVisitorRecord:", error);
    throw error;
  }
}

export async function getAllVisitorRecords(): Promise<VisitorRecord[]> {
  try {
    console.log("[Service] Fetching all visitor records");
    
    const [rows] = await db.query(GET_ALL_VISITOR_RECORDS);
    console.log(`[Service] Found ${(rows as any[]).length} visitor records`);
    
    return rows as VisitorRecord[];
  } catch (error) {
    console.error("Error in getAllVisitorRecords:", error);
    throw error;
  }
}

export async function getVisitorRecordById(id: number): Promise<VisitorRecord | null> {
  try {
    console.log(`[Service] Fetching visitor record by ID: ${id}`);
    
    const [rows] = await db.query(GET_VISITOR_RECORD_BY_ID, [id]);
    const visitorRecords = rows as VisitorRecord[];
    
    if (visitorRecords.length === 0) {
      console.log(`[Service] No visitor record found with ID: ${id}`);
      return null;
    }
    
    console.log(`[Service] Found visitor record:`, visitorRecords[0]);
    return visitorRecords[0];
  } catch (error) {
    console.error("Error in getVisitorRecordById:", error);
    throw error;
  }
}

export async function getVisitorRecordByVisitorId(visitorId: string): Promise<VisitorRecord | null> {
  try {
    console.log(`[Service] Fetching visitor record by visitor ID: ${visitorId}`);
    
    const [rows] = await db.query(GET_VISITOR_RECORD_BY_VISITOR_ID, [visitorId]);
    const visitorRecords = rows as VisitorRecord[];
    
    if (visitorRecords.length === 0) {
      console.log(`[Service] No visitor record found with visitor ID: ${visitorId}`);
      return null;
    }
    
    console.log(`[Service] Found visitor record:`, visitorRecords[0]);
    return visitorRecords[0];
  } catch (error) {
    console.error("Error in getVisitorRecordByVisitorId:", error);
    throw error;
  }
}

export async function updateVisitorRecord(id: number, visitorData: Partial<VisitorRecord>): Promise<any> {
  try {
    console.log(`[Service] Updating visitor record ID: ${id}`, visitorData);
    
    const {
      visitor_id,
      visitor_name,
      contact_no,
      purpose_of_visit,
      department_to_visit,
      authorized_by,
      gate_pass_no,
      entry_date,
      entry_time,
      exit_date,
      exit_time,
      pass_issued,
      visitor_type,
      status,
      remarks,
      updated_by
    } = visitorData;

    const [result] = await db.query(UPDATE_VISITOR_RECORD, [
      visitor_id,
      visitor_name,
      contact_no,
      purpose_of_visit,
      department_to_visit,
      authorized_by,
      gate_pass_no,
      entry_date,
      entry_time,
      exit_date,
      exit_time,
      pass_issued,
      visitor_type,
      status,
      remarks,
      updated_by,
      id
    ]);

    console.log("[Service] Visitor record updated successfully:", result);
    return result;
  } catch (error) {
    console.error("Error in updateVisitorRecord:", error);
    throw error;
  }
}

export async function deleteVisitorRecord(id: number): Promise<any> {
  try {
    console.log(`[Service] Deleting visitor record ID: ${id}`);
    
    const [result] = await db.query(DELETE_VISITOR_RECORD, [id]);
    console.log("[Service] Visitor record deleted successfully:", result);
    
    return result;
  } catch (error) {
    console.error("Error in deleteVisitorRecord:", error);
    throw error;
  }
}

export async function getVisitorRecordsByStatus(status: string): Promise<VisitorRecord[]> {
  try {
    console.log(`[Service] Fetching visitor records by status: ${status}`);
    
    const [rows] = await db.query(GET_VISITOR_RECORDS_BY_STATUS, [status]);
    console.log(`[Service] Found ${(rows as any[]).length} visitor records with status: ${status}`);
    
    return rows as VisitorRecord[];
  } catch (error) {
    console.error("Error in getVisitorRecordsByStatus:", error);
    throw error;
  }
}

export async function getVisitorRecordsByType(visitorType: string): Promise<VisitorRecord[]> {
  try {
    console.log(`[Service] Fetching visitor records by type: ${visitorType}`);
    
    const [rows] = await db.query(GET_VISITOR_RECORDS_BY_TYPE, [visitorType]);
    console.log(`[Service] Found ${(rows as any[]).length} visitor records with type: ${visitorType}`);
    
    return rows as VisitorRecord[];
  } catch (error) {
    console.error("Error in getVisitorRecordsByType:", error);
    throw error;
  }
}

export async function getActiveVisitors(): Promise<VisitorRecord[]> {
  try {
    console.log("[Service] Fetching active visitors");
    
    const [rows] = await db.query(GET_ACTIVE_VISITORS);
    console.log(`[Service] Found ${(rows as any[]).length} active visitors`);
    
    return rows as VisitorRecord[];
  } catch (error) {
    console.error("Error in getActiveVisitors:", error);
    throw error;
  }
}

export async function getVisitorRecordsByDateRange(startDate: string, endDate: string): Promise<VisitorRecord[]> {
  try {
    console.log(`[Service] Fetching visitor records from ${startDate} to ${endDate}`);
    
    const [rows] = await db.query(GET_VISITOR_RECORDS_BY_DATE_RANGE, [startDate, endDate]);
    console.log(`[Service] Found ${(rows as any[]).length} visitor records in date range`);
    
    return rows as VisitorRecord[];
  } catch (error) {
    console.error("Error in getVisitorRecordsByDateRange:", error);
    throw error;
  }
}

export async function searchVisitorRecords(searchTerm: string): Promise<VisitorRecord[]> {
  try {
    console.log(`[Service] Searching visitor records with term: ${searchTerm}`);
    
    const searchPattern = `%${searchTerm}%`;
    const [rows] = await db.query(SEARCH_VISITOR_RECORDS, [
      searchPattern,
      searchPattern,
      searchPattern,
      searchPattern
    ]);
    
    console.log(`[Service] Found ${(rows as any[]).length} visitor records matching search term`);
    return rows as VisitorRecord[];
  } catch (error) {
    console.error("Error in searchVisitorRecords:", error);
    throw error;
  }
}
