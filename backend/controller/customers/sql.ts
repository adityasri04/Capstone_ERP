export const GET_ALL_CUSTOMERS = `SELECT * FROM customers WHERE customer_type = 'customer'`;

export const GET_CUSTOMER_BY_ID = `SELECT * FROM customers WHERE customer_id = ?`;

export const CREATE_CUSTOMER = `
  INSERT INTO customers (
    customer_code, name, address, city, state, pin_code, 
    gst_no, contact_number, whatsapp_number, email, pan_no, customer_type
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const UPDATE_CUSTOMER = `
  UPDATE customers SET
    customer_code = ?, name = ?, address = ?, city = ?, state = ?, 
    pin_code = ?, gst_no = ?, contact_number = ?, whatsapp_number = ?, 
    email = ?, pan_no = ?, customer_type = ?
  WHERE customer_id = ?
`;

export const DELETE_CUSTOMER = `DELETE FROM customers WHERE customer_id = ?`;

export const SEARCH_CUSTOMERS_BY_NAME = `
  SELECT customer_id, name as customer_name, contact_number, email, address 
  FROM customers 
  WHERE name LIKE ?
`;

export const GET_ALL_DEALERS = `SELECT * FROM customers WHERE customer_type = 'dealer'`;

export const UPDATE_CUSTOMER_SUMMARY = `
  UPDATE customers c
  LEFT JOIN (
    SELECT 
        customer_name, 
        COUNT(*) AS closed_order_count
    FROM sales_closed_order
    WHERE status = 'closed'
    GROUP BY customer_name
  ) co ON c.name = co.customer_name
  LEFT JOIN (
    SELECT 
        customer_name, 
        SUM(invoice_total) AS total_invoice_amount
    FROM invoices
    GROUP BY customer_name
  ) ci ON c.name = ci.customer_name
  SET 
    c.closed_order_count = IFNULL(co.closed_order_count, 0),
    c.total_invoice_amount = IFNULL(ci.total_invoice_amount, 0);
`;

// End Customer SQL queries
export const CREATE_END_CUSTOMER = `
  INSERT INTO dealer_end_customers (dealer_name, end_customer_name, created_at, updated_at)
  VALUES (?, ?, NOW(), NOW())
`;

export const GET_END_CUSTOMERS_BY_DEALER = `
  SELECT id, dealer_name, end_customer_name, created_at, updated_at
  FROM dealer_end_customers
  WHERE dealer_name = ?
  ORDER BY end_customer_name ASC
`;

export const GET_ALL_END_CUSTOMERS = `
  SELECT id, dealer_name, end_customer_name, created_at, updated_at
  FROM dealer_end_customers
  ORDER BY dealer_name ASC, end_customer_name ASC
`;

export const DELETE_END_CUSTOMER = `
  DELETE FROM dealer_end_customers WHERE id = ?
`;

export const CHECK_END_CUSTOMER_EXISTS = `
  SELECT id FROM dealer_end_customers 
  WHERE dealer_name = ? AND end_customer_name = ?
`;

// Get dealer analytics with end customer split
export const GET_DEALER_ANALYTICS = `
  SELECT 
    c.name as dealer_name,
    (SELECT COUNT(DISTINCT sales_closed_order_id) FROM sales_closed_order 
     WHERE (dealer_name = c.name OR (dealer_name IS NULL AND customer_name = c.name))) as total_orders,
    (SELECT COALESCE(SUM(invoice_total), 0) FROM invoices 
     WHERE dealer_name = c.name OR (dealer_name IS NULL AND customer_name = c.name)) as total_invoice_amount
  FROM customers c
  WHERE c.customer_id = ? AND c.customer_type = 'dealer'
`;

// Get end customer wise analytics for a dealer
export const GET_END_CUSTOMER_ANALYTICS = `
  SELECT 
    so.end_customer_name,
    COUNT(DISTINCT so.sales_closed_order_id) as order_count,
    COALESCE(SUM(i.invoice_total), 0) as invoice_amount
  FROM sales_closed_order so
  LEFT JOIN invoices i ON so.sales_closed_order_id = i.sales_closed_order_id
  WHERE (so.dealer_name = ? OR (so.dealer_name IS NULL AND so.customer_name = ?))
    AND so.end_customer_name IS NOT NULL
    AND so.end_customer_name != ''
  GROUP BY so.end_customer_name
  ORDER BY so.end_customer_name ASC
`;

// Get end customers from previous records (enquiries, quotations, sales orders) for a customer name
export const GET_END_CUSTOMERS_BY_CUSTOMER_NAME = `
  SELECT DISTINCT end_customer_name
  FROM (
    SELECT end_customer_name FROM crm_enquiries 
    WHERE customer_name = ? AND end_customer_name IS NOT NULL AND end_customer_name != ''
    UNION
    SELECT end_customer_name FROM crm_quotations 
    WHERE customer_name = ? AND end_customer_name IS NOT NULL AND end_customer_name != ''
    UNION
    SELECT end_customer_name FROM sales_closed_order 
    WHERE customer_name = ? AND end_customer_name IS NOT NULL AND end_customer_name != ''
  ) AS combined
  ORDER BY end_customer_name ASC
`;

// Contacts table for customers (schema expected):
// CREATE TABLE customer_contacts (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   customer_id INT NOT NULL,
//   name VARCHAR(255),
//   email VARCHAR(255),
//   contact_number VARCHAR(50),
//   designation VARCHAR(255),
//   is_primary TINYINT(1) DEFAULT 0,
//   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//   FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE
// );
export const GET_CUSTOMER_CONTACTS = `SELECT id, name, email, contact_number, designation, is_primary FROM customer_contacts WHERE customer_id = ? ORDER BY is_primary DESC, id ASC`;
export const DELETE_CUSTOMER_CONTACTS = `DELETE FROM customer_contacts WHERE customer_id = ?`;
export const INSERT_CUSTOMER_CONTACT = `INSERT INTO customer_contacts (customer_id, name, email, contact_number, designation, is_primary) VALUES (?, ?, ?, ?, ?, ?)`;