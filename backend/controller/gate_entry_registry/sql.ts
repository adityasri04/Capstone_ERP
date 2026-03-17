export const CREATE_GATE_ENTRY = `
    INSERT INTO gate_entry_registry (
        entry_id,
        entry_type,
        entry_date,
        entry_time,
        employee_name,
        id_type,
        id_number,
        contact_number,
        purpose_of_visit,
        department_to_visit,
        authorized_by,
        gate_pass_no,
        status,
        pass_issued,
        remarks,
        created_by,
        updated_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const GET_ALL_GATE_ENTRIES = `
    SELECT 
        id,
        entry_id,
        entry_type,
        entry_date,
        entry_time,
        employee_name,
        id_type,
        id_number,
        contact_number,
        purpose_of_visit,
        department_to_visit,
        authorized_by,
        gate_pass_no,
        status,
        pass_issued,
        remarks,
        created_at,
        updated_at,
        created_by,
        updated_by
    FROM gate_entry_registry
    ORDER BY created_at DESC
`;

export const GET_GATE_ENTRY_BY_ID = `
    SELECT 
        id,
        entry_id,
        entry_type,
        entry_date,
        entry_time,
        employee_name,
        id_type,
        id_number,
        contact_number,
        purpose_of_visit,
        department_to_visit,
        authorized_by,
        gate_pass_no,
        status,
        pass_issued,
        remarks,
        created_at,
        updated_at,
        created_by,
        updated_by
    FROM gate_entry_registry
    WHERE id = ?
`;

export const UPDATE_GATE_ENTRY = `
    UPDATE gate_entry_registry
    SET
        entry_id = ?,
        entry_type = ?,
        entry_date = ?,
        entry_time = ?,
        employee_name = ?,
        id_type = ?,
        id_number = ?,
        contact_number = ?,
        purpose_of_visit = ?,
        department_to_visit = ?,
        authorized_by = ?,
        gate_pass_no = ?,
        status = ?,
        pass_issued = ?,
        remarks = ?,
        updated_by = ?
    WHERE id = ?
`;

export const DELETE_GATE_ENTRY = `
    DELETE FROM gate_entry_registry
    WHERE id = ?
`;

export const GET_GATE_ENTRIES_BY_STATUS = `
    SELECT 
        id,
        entry_id,
        entry_type,
        entry_date,
        entry_time,
        employee_name,
        id_type,
        id_number,
        contact_number,
        purpose_of_visit,
        department_to_visit,
        authorized_by,
        gate_pass_no,
        status,
        pass_issued,
        remarks,
        created_at,
        updated_at,
        created_by,
        updated_by
    FROM gate_entry_registry
    WHERE status = ?
    ORDER BY created_at DESC
`;

export const GET_GATE_ENTRIES_BY_ENTRY_TYPE = `
    SELECT 
        id,
        entry_id,
        entry_type,
        entry_date,
        entry_time,
        employee_name,
        id_type,
        id_number,
        contact_number,
        purpose_of_visit,
        department_to_visit,
        authorized_by,
        gate_pass_no,
        status,
        pass_issued,
        remarks,
        created_at,
        updated_at,
        created_by,
        updated_by
    FROM gate_entry_registry
    WHERE entry_type = ?
    ORDER BY created_at DESC
`;

export const SEARCH_GATE_ENTRIES = `
    SELECT 
        id,
        entry_id,
        entry_type,
        entry_date,
        entry_time,
        employee_name,
        id_type,
        id_number,
        contact_number,
        purpose_of_visit,
        department_to_visit,
        authorized_by,
        gate_pass_no,
        status,
        pass_issued,
        remarks,
        created_at,
        updated_at,
        created_by,
        updated_by
    FROM gate_entry_registry
    WHERE 
        entry_id LIKE ? OR
        employee_name LIKE ? OR
        department_to_visit LIKE ? OR
        purpose_of_visit LIKE ?
    ORDER BY created_at DESC
`;
