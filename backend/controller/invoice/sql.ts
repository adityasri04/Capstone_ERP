// Update CREATE_INVOICE query
export const CREATE_INVOICE = `
  INSERT INTO invoices (
    invoice_type, customer_name, dealer_name, end_customer_name, customer_address, customer_gstin, order_details,
    invoice_no, invoice_date, reverse_charge, transport_name, vehicle_registration_no,
    date_of_supply, place_of_supply, site_engineer_name, site_engineer_visit_date,
    total, pf, cgst, sgst, igst, sales_closed_order_id, created_at, updated_at, eway_no
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

// Update GET_INVOICES to include all the new fields
export const GET_INVOICES = `
  SELECT 
    id, invoice_type, customer_name, customer_address, customer_gstin, 
    order_details, invoice_no, invoice_date, reverse_charge, 
    transport_name, vehicle_registration_no, date_of_supply, place_of_supply,
    site_engineer_name, site_engineer_visit_date, total, pf, cgst, sgst, igst,
    pf_total, invoice_total, sales_closed_order_id, eway_no, created_at, updated_at
  FROM invoices 
  ORDER BY created_at DESC
`;

// Update GET_INVOICES_BY_SALES_ORDER to include all the new fields
export const GET_INVOICES_BY_SALES_ORDER = `
  SELECT 
    id, invoice_type, customer_name, customer_address, customer_gstin, 
    order_details, invoice_no, invoice_date, reverse_charge, 
    transport_name, vehicle_registration_no, date_of_supply, place_of_supply,
    site_engineer_name, site_engineer_visit_date, total, pf, cgst, sgst, igst,
    pf_total, invoice_total, sales_closed_order_id, eway_no, created_at, updated_at
  FROM invoices 
  WHERE sales_closed_order_id = ?
  ORDER BY created_at DESC
`;

export const GET_INVOICE_BY_ID = `
  SELECT 
    id,
    invoice_type,
    customer_name,
    customer_address,
    customer_gstin,
    order_details,
    invoice_no,
    invoice_date,
    reverse_charge,
    transport_name,
    vehicle_registration_no,
    date_of_supply,
    place_of_supply,
    site_engineer_name,
    site_engineer_visit_date,
    invoice_total,
    sales_closed_order_id,
    created_at,
    updated_at
  FROM invoices
  WHERE id = ?
`;

// Update UPDATE_INVOICE query 
export const UPDATE_INVOICE = `
  UPDATE invoices SET
    invoice_type = ?,
    customer_name = ?,
    dealer_name = ?,
    end_customer_name = ?,
    customer_address = ?,
    customer_gstin = ?,
    order_details = ?,
    invoice_no = ?,
    invoice_date = ?,
    reverse_charge = ?,
    transport_name = ?,
    vehicle_registration_no = ?,
    date_of_supply = ?,
    place_of_supply = ?,
    site_engineer_name = ?,
    site_engineer_visit_date = ?,
    pf = ?,
    cgst = ?,
    sgst = ?,
    igst = ?,
    eway_no = ?,
    updated_at = ?
  WHERE id = ?
`;

export const DELETE_INVOICE = `
  DELETE FROM invoices WHERE id = ?
`;


// Add new query to update just the E-way number
export const UPDATE_INVOICE_EWAY_NO = `
  UPDATE invoices SET
    eway_no = ?,
    updated_at = ?
  WHERE id = ?
`;

// Add query to recalculate total based on item amounts
export const UPDATE_INVOICE_TOTAL = `
  UPDATE invoices
  SET total = (
    SELECT COALESCE(SUM(amount), 0)
    FROM invoice_items
    WHERE invoice_id = ?
  )
  WHERE id = ?
`;
