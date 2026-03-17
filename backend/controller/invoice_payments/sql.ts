// ------------- INVOICE QUERIES -------------

// Create a new invoice with additional fields for sub_status, due_date, and payment_status
export const CREATE_INVOICE = `
  INSERT INTO invoices (
    invoice_type, sub_status, customer_name, dealer_name, end_customer_name, customer_address, customer_gstin, order_details,
    invoice_no, invoice_date, due_date, reverse_charge, transport_name, vehicle_registration_no,
    date_of_supply, place_of_supply, site_engineer_name, site_engineer_visit_date,
    total, pf, cgst, sgst, igst, payment_status, sales_closed_order_id, created_at, updated_at, eway_no
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

// Get all invoices with payment information
export const GET_INVOICES = `
  SELECT 
    i.id, i.invoice_type, i.sub_status, i.customer_name, i.customer_address, i.customer_gstin, 
    i.order_details, i.invoice_no, i.invoice_date, i.due_date, i.reverse_charge, 
    i.transport_name, i.vehicle_registration_no, i.date_of_supply, i.place_of_supply,
    i.site_engineer_name, i.site_engineer_visit_date, i.total, i.pf, i.cgst, i.sgst, i.igst,
    i.pf_total, i.invoice_total, i.sales_closed_order_id, i.eway_no, i.payment_status, 
    i.created_at, i.updated_at,
    COALESCE(SUM(p.payment_received), 0) as total_paid,
    (i.invoice_total - COALESCE(SUM(p.payment_received), 0)) as balance_due,
    COUNT(p.id) as payment_count
  FROM invoices i
  LEFT JOIN payments p ON i.id = p.invoice_id
  GROUP BY i.id
  ORDER BY i.created_at DESC
`;

// Get a specific invoice by ID with payment details
export const GET_INVOICE_BY_ID = `
  SELECT 
    i.id, i.invoice_type, i.sub_status, i.customer_name, i.customer_address, i.customer_gstin, 
    i.order_details, i.invoice_no, i.invoice_date, i.due_date, i.reverse_charge, 
    i.transport_name, i.vehicle_registration_no, i.date_of_supply, i.place_of_supply,
    i.site_engineer_name, i.site_engineer_visit_date, i.total, i.pf, i.cgst, i.sgst, i.igst,
    i.pf_total, i.invoice_total, i.sales_closed_order_id, i.eway_no, i.payment_status, 
    i.created_at, i.updated_at,
    COALESCE(SUM(p.payment_received), 0) as total_paid,
    (i.invoice_total - COALESCE(SUM(p.payment_received), 0)) as balance_due,
    COUNT(p.id) as payment_count
  FROM invoices i
  LEFT JOIN payments p ON i.id = p.invoice_id
  WHERE i.id = ?
  GROUP BY i.id
`;

// Get invoices by sales order ID
export const GET_INVOICES_BY_SALES_ORDER = `
  SELECT 
    i.id, i.invoice_type, i.sub_status, i.customer_name, i.customer_address, i.customer_gstin, 
    i.order_details, i.invoice_no, i.invoice_date, i.due_date, i.reverse_charge, 
    i.transport_name, i.vehicle_registration_no, i.date_of_supply, i.place_of_supply,
    i.site_engineer_name, i.site_engineer_visit_date, i.total, i.pf, i.cgst, i.sgst, i.igst,
    i.pf_total, i.invoice_total, i.sales_closed_order_id, i.eway_no, i.payment_status, 
    i.created_at, i.updated_at,
    COALESCE(SUM(p.payment_received), 0) as total_paid,
    (i.invoice_total - COALESCE(SUM(p.payment_received), 0)) as balance_due,
    COUNT(p.id) as payment_count
  FROM invoices i
  LEFT JOIN payments p ON i.id = p.invoice_id
  WHERE i.sales_closed_order_id = ?
  GROUP BY i.id
  ORDER BY i.created_at DESC
`;

// Update an invoice with new fields
export const UPDATE_INVOICE = `
  UPDATE invoices SET
    invoice_type = ?,
    sub_status = ?,
    customer_name = ?,
    dealer_name = ?,
    end_customer_name = ?,
    customer_address = ?,
    customer_gstin = ?,
    order_details = ?,
    invoice_no = ?,
    invoice_date = ?,
    due_date = ?,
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
    payment_status = ?,
    updated_at = ?
  WHERE id = ?
`;

// Delete an invoice
export const DELETE_INVOICE = `
  DELETE FROM invoices WHERE id = ?
`;

// Update invoice E-way number
export const UPDATE_INVOICE_EWAY_NO = `
  UPDATE invoices SET
    eway_no = ?,
    updated_at = ?
  WHERE id = ?
`;

// Update invoice total based on item amounts
export const UPDATE_INVOICE_TOTAL = `
  UPDATE invoices
  SET total = (
    SELECT COALESCE(SUM(amount), 0)
    FROM invoice_items
    WHERE invoice_id = ?
  )
  WHERE id = ?
`;

// Update payment status based on payments and due date
export const UPDATE_PAYMENT_STATUS = `
  UPDATE invoices i
  SET payment_status = 
    CASE
      WHEN (
        SELECT COALESCE(SUM(payment_received), 0) 
        FROM payments 
        WHERE invoice_id = i.id
      ) >= i.invoice_total THEN 
        CASE
          WHEN (
            SELECT MAX(received_date) 
            FROM payments 
            WHERE invoice_id = i.id
          ) > i.due_date THEN 'PAID_LATE'
          ELSE 'PAID'
        END
      WHEN (
        SELECT COALESCE(SUM(payment_received), 0) 
        FROM payments 
        WHERE invoice_id = i.id
      ) > 0 THEN 'PARTIALLY_PAID'
      WHEN CURRENT_DATE > i.due_date THEN 'OVERDUE'
      ELSE payment_status
    END
  WHERE i.id = ?
`;

// ------------- INVOICE ITEMS QUERIES -------------

// Create a new invoice item
export const CREATE_INVOICE_ITEM = `
  INSERT INTO invoice_items (
    invoice_id, item_name, hsn_code, quantity, unit, rate
  ) VALUES (?, ?, ?, ?, ?, ?)
`;

// Get all items for an invoice
export const GET_INVOICE_ITEMS = `
  SELECT 
    id, invoice_id, item_name, hsn_code, quantity, unit, rate, amount
  FROM invoice_items
  WHERE invoice_id = ?
  ORDER BY id ASC
`;

// Get a specific invoice item
export const GET_INVOICE_ITEM_BY_ID = `
  SELECT 
    id, invoice_id, item_name, hsn_code, quantity, unit, rate, amount
  FROM invoice_items 
  WHERE id = ?
`;

// Update an invoice item
export const UPDATE_INVOICE_ITEM = `
  UPDATE invoice_items SET
    item_name = ?, 
    hsn_code = ?, 
    quantity = ?, 
    unit = ?, 
    rate = ?
  WHERE id = ?
`;

// Delete an invoice item
export const DELETE_INVOICE_ITEM = `
  DELETE FROM invoice_items WHERE id = ?
`;

// ------------- PAYMENT QUERIES -------------

// Create a new payment record
export const CREATE_PAYMENT = `
  INSERT INTO payments (
    invoice_id, payment_received, received_date, transaction_id, payment_method, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?)
`;

// Get all payments for an invoice
export const GET_PAYMENTS_BY_INVOICE = `
  SELECT 
    id, invoice_id, payment_received, received_date, transaction_id, payment_method, created_at, updated_at
  FROM payments
  WHERE invoice_id = ?
  ORDER BY received_date ASC
`;

// Get a payment by ID
export const GET_PAYMENT_BY_ID = `
  SELECT 
    id, invoice_id, payment_received, received_date, transaction_id, payment_method, created_at, updated_at
  FROM payments
  WHERE id = ?
`;

// Update a payment record
export const UPDATE_PAYMENT = `
  UPDATE payments SET
    payment_received = ?,
    received_date = ?,
    transaction_id = ?,
    payment_method = ?,
    updated_at = ?
  WHERE id = ?
`;

// Delete a payment
export const DELETE_PAYMENT = `
  DELETE FROM payments WHERE id = ?
`;

// Get summary of payments by invoice
export const GET_PAYMENT_SUMMARY = `
  SELECT 
    invoice_id,
    COUNT(*) as payment_count,
    SUM(payment_received) as total_received,
    MAX(received_date) as last_payment_date
  FROM payments
  WHERE invoice_id = ?
  GROUP BY invoice_id
`;

// Get overdue invoices
export const GET_OVERDUE_INVOICES = `
  SELECT 
    i.id, i.invoice_no, i.customer_name, i.invoice_date, i.due_date, i.invoice_total,
    COALESCE(SUM(p.payment_received), 0) as total_paid,
    (i.invoice_total - COALESCE(SUM(p.payment_received), 0)) as balance_due,
    DATEDIFF(CURRENT_DATE, i.due_date) as days_overdue
  FROM invoices i
  LEFT JOIN payments p ON i.id = p.invoice_id
  WHERE 
    i.due_date < CURRENT_DATE AND 
    (
      COALESCE(SUM(p.payment_received), 0) < i.invoice_total OR
      p.id IS NULL
    )
  GROUP BY i.id
  ORDER BY i.due_date ASC
`;