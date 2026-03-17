// SQL queries for Employee Management

export const GET_EMPLOYEES = `
  SELECT 
    id,
    name,
    designation,
    department,
    contact_no as contactNo,
    email
  FROM employees 
  WHERE is_active = true
  ORDER BY name ASC
`;

export const GET_EMPLOYEE_BY_ID = `
  SELECT 
    e.id,
    e.name,
    e.designation,
    e.department,
    e.dob,
    e.join_date,
    e.work_location,
    e.gender,
    e.contact_no,
    e.email,
    e.address,
    e.bank_name,
    e.bank_ifsc,
    e.bank_acc_no,
    e.pf_uan,
    e.aadhar_no,
    e.pan_no
  FROM employees e
  WHERE e.id = ? AND e.is_active = true
`;

export const CREATE_EMPLOYEE = `
  INSERT INTO employees (
    id, name, designation, department, dob, join_date, 
    work_location, gender, contact_no, email, address,
    bank_name, bank_ifsc, bank_acc_no, pf_uan, aadhar_no, pan_no
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const UPDATE_EMPLOYEE = `
  UPDATE employees SET
    name = ?,
    designation = ?,
    department = ?,
    dob = ?,
    join_date = ?,
    work_location = ?,
    gender = ?,
    contact_no = ?,
    email = ?,
    address = ?,
    bank_name = ?,
    bank_ifsc = ?,
    bank_acc_no = ?,
    pf_uan = ?,
    aadhar_no = ?,
    pan_no = ?
  WHERE id = ?
`;

export const DELETE_EMPLOYEE = `
  UPDATE employees 
  SET is_active = false 
  WHERE id = ?
`;

export const GET_EMPLOYEE_DOCUMENTS = `
  SELECT id, employee_id, doc_type, file_path, created_at
  FROM employee_documents
  WHERE employee_id = ?
`;

export const CREATE_EMPLOYEE_DOCUMENT = `
  INSERT INTO employee_documents (id, employee_id, doc_type, file_path)
  VALUES (?, ?, ?, ?)
`;

export const DELETE_EMPLOYEE_DOCUMENT = `
  DELETE FROM employee_documents
  WHERE id = ?
`;

export const GET_EMPLOYEE_HISTORY = `
  SELECT id, employee_id, company_name, job_title, start_date, 
         end_date, last_ctc, responsibilities, reason_for_leaving
  FROM employee_history
  WHERE employee_id = ?
  ORDER BY start_date DESC
`;

export const CREATE_EMPLOYEE_HISTORY = `
  INSERT INTO employee_history (
    id, employee_id, company_name, job_title, start_date, 
    end_date, last_ctc, responsibilities, reason_for_leaving
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

export const DELETE_EMPLOYEE_HISTORY = `
  DELETE FROM employee_history
  WHERE id = ?
`;

export const GET_EMPLOYEE_PERFORMANCE_PARAMETERS = `
  SELECT id, employee_id, param_name, ideal_value
  FROM employee_performance_parameters
  WHERE employee_id = ?
  ORDER BY created_at ASC
`;

export const CREATE_EMPLOYEE_PERFORMANCE_PARAMETER = `
  INSERT INTO employee_performance_parameters (id, employee_id, param_name, ideal_value)
  VALUES (?, ?, ?, ?)
`;

export const DELETE_EMPLOYEE_PERFORMANCE_PARAMETERS = `
  DELETE FROM employee_performance_parameters
  WHERE employee_id = ?
`;

