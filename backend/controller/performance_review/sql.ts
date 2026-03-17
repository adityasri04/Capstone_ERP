// SQL queries for Performance Review Management

export const GET_PERFORMANCE_REVIEWS = `
  SELECT 
    pr.id,
    pr.employee_name,
    pr.start_date,
    pr.end_date,
    pr.created_at,
    pr.updated_at,
    e.name,
    e.designation,
    e.department,
    e.contact_no as contactNo,
    e.email
  FROM performance_reviews pr
  LEFT JOIN employees e ON pr.employee_name = e.name
  ORDER BY pr.created_at DESC
`;

export const GET_PERFORMANCE_REVIEW_BY_ID = `
  SELECT 
    pr.id,
    pr.employee_name,
    pr.start_date,
    pr.end_date,
    pr.created_at,
    pr.updated_at
  FROM performance_reviews pr
  WHERE pr.id = ?
`;

export const CREATE_PERFORMANCE_REVIEW = `
  INSERT INTO performance_reviews (id, employee_name, start_date, end_date)
  VALUES (?, ?, ?, ?)
`;

export const UPDATE_PERFORMANCE_REVIEW = `
  UPDATE performance_reviews SET
    employee_name = ?,
    start_date = ?,
    end_date = ?
  WHERE id = ?
`;

export const DELETE_PERFORMANCE_REVIEW = `
  DELETE FROM performance_reviews WHERE id = ?
`;

export const GET_PERFORMANCE_REVIEW_ITEMS = `
  SELECT 
    id,
    review_id,
    parameter,
    ideal_value,
    value_earned,
    comments,
    created_at,
    updated_at
  FROM performance_review_items
  WHERE review_id = ?
  ORDER BY created_at ASC
`;

export const CREATE_PERFORMANCE_REVIEW_ITEM = `
  INSERT INTO performance_review_items (
    id, review_id, parameter, ideal_value, value_earned, comments
  ) VALUES (?, ?, ?, ?, ?, ?)
`;

export const DELETE_PERFORMANCE_REVIEW_ITEMS = `
  DELETE FROM performance_review_items WHERE review_id = ?
`;

