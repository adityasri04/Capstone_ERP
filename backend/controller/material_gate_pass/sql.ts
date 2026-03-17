export const CREATE_MATERIAL_GATE_PASS = `
    INSERT INTO material_gate_pass (
        pass_id,
        pass_type,
        pass_date,
        pass_time,
        material_description,
        quantity,
        unit,
        vehicle_no,
        vendor_customer_name,
        vendor_customer_type,
        approved_by,
        status,
        remarks,
        created_by,
        updated_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const GET_ALL_MATERIAL_GATE_PASSES = `
    SELECT 
        id,
        pass_id,
        pass_type,
        pass_date,
        pass_time,
        material_description,
        quantity,
        unit,
        vehicle_no,
        vendor_customer_name,
        vendor_customer_type,
        approved_by,
        status,
        remarks,
        created_at,
        updated_at,
        created_by,
        updated_by
    FROM material_gate_pass
    ORDER BY created_at DESC
`;

export const GET_MATERIAL_GATE_PASS_BY_ID = `
    SELECT 
        id,
        pass_id,
        pass_type,
        pass_date,
        pass_time,
        material_description,
        quantity,
        unit,
        vehicle_no,
        vendor_customer_name,
        vendor_customer_type,
        approved_by,
        status,
        remarks,
        created_at,
        updated_at,
        created_by,
        updated_by
    FROM material_gate_pass
    WHERE id = ?
`;

export const UPDATE_MATERIAL_GATE_PASS = `
    UPDATE material_gate_pass
    SET
        pass_id = ?,
        pass_type = ?,
        pass_date = ?,
        pass_time = ?,
        material_description = ?,
        quantity = ?,
        unit = ?,
        vehicle_no = ?,
        vendor_customer_name = ?,
        vendor_customer_type = ?,
        approved_by = ?,
        status = ?,
        remarks = ?,
        updated_by = ?
    WHERE id = ?
`;

export const DELETE_MATERIAL_GATE_PASS = `
    DELETE FROM material_gate_pass
    WHERE id = ?
`;

export const GET_MATERIAL_GATE_PASSES_BY_STATUS = `
    SELECT 
        id,
        pass_id,
        pass_type,
        pass_date,
        pass_time,
        material_description,
        quantity,
        unit,
        vehicle_no,
        vendor_customer_name,
        vendor_customer_type,
        approved_by,
        status,
        remarks,
        created_at,
        updated_at,
        created_by,
        updated_by
    FROM material_gate_pass
    WHERE status = ?
    ORDER BY created_at DESC
`;

export const GET_MATERIAL_GATE_PASSES_BY_PASS_TYPE = `
    SELECT 
        id,
        pass_id,
        pass_type,
        pass_date,
        pass_time,
        material_description,
        quantity,
        unit,
        vehicle_no,
        vendor_customer_name,
        vendor_customer_type,
        approved_by,
        status,
        remarks,
        created_at,
        updated_at,
        created_by,
        updated_by
    FROM material_gate_pass
    WHERE pass_type = ?
    ORDER BY created_at DESC
`;

export const SEARCH_MATERIAL_GATE_PASSES = `
    SELECT 
        id,
        pass_id,
        pass_type,
        pass_date,
        pass_time,
        material_description,
        quantity,
        unit,
        vehicle_no,
        vendor_customer_name,
        vendor_customer_type,
        approved_by,
        status,
        remarks,
        created_at,
        updated_at,
        created_by,
        updated_by
    FROM material_gate_pass
    WHERE 
        pass_id LIKE ? OR
        vendor_customer_name LIKE ? OR
        material_description LIKE ? OR
        vehicle_no LIKE ?
    ORDER BY created_at DESC
`;
