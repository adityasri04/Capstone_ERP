import db from "../../utils/db";
import { v4 as uuidv4 } from "uuid";
import {
  CREATE_EMPLOYEE,
  DELETE_EMPLOYEE,
  GET_EMPLOYEE_BY_ID,
  GET_EMPLOYEES,
  UPDATE_EMPLOYEE,
  CREATE_EMPLOYEE_DOCUMENT,
  DELETE_EMPLOYEE_DOCUMENT,
  CREATE_EMPLOYEE_HISTORY,
  DELETE_EMPLOYEE_HISTORY,
  GET_EMPLOYEE_DOCUMENTS,
  GET_EMPLOYEE_HISTORY,
  GET_EMPLOYEE_PERFORMANCE_PARAMETERS,
  CREATE_EMPLOYEE_PERFORMANCE_PARAMETER,
  DELETE_EMPLOYEE_PERFORMANCE_PARAMETERS,
} from "./sql";

export async function fetch_employees() {
  const employees = ((await db.query(GET_EMPLOYEES)) as any)[0];
  return employees;
}

export async function fetch_employee(id: string) {
  const result = ((await db.query(GET_EMPLOYEE_BY_ID, [id])) as any)[0];
  if (result.length === 0) {
    return null;
  }
  const employee = result[0];

  // Fetch documents
  const documents = ((await db.query(GET_EMPLOYEE_DOCUMENTS, [id])) as any)[0];
  employee.documents = documents || [];

  // Fetch employment history
  const history = ((await db.query(GET_EMPLOYEE_HISTORY, [id])) as any)[0];
  employee.employment_history = history || [];

  // Fetch performance parameters
  const performanceParams = ((await db.query(GET_EMPLOYEE_PERFORMANCE_PARAMETERS, [id])) as any)[0];
  employee.performance_parameters = performanceParams || [];
  
  console.log("Backend fetched employee:", {
    id: employee.id,
    name: employee.name,
    history: employee.employment_history,
    performanceParams: employee.performance_parameters
  });

  return employee;
}

export async function create_employee_service(employeeData: any) {
  const id = uuidv4();

  const {
    name,
    designation,
    department,
    dob,
    join_date,
    work_location,
    gender,
    contact_no,
    email,
    address,
    bank_name,
    bank_ifsc,
    bank_acc_no,
    pf_uan,
    aadhar_no,
    pan_no,
    documents,
    employment_history,
  } = employeeData;

  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    // Insert employee
    await conn.query(CREATE_EMPLOYEE, [
      id,
      name,
      designation || "",
      department || "",
      dob || null,
      join_date || null,
      work_location || "",
      gender || "",
      contact_no || "",
      email || "",
      address || "",
      bank_name || "",
      bank_ifsc || "",
      bank_acc_no || "",
      pf_uan || "",
      aadhar_no || "",
      pan_no || "",
    ]);

    // Insert documents if provided
    if (documents && Array.isArray(documents)) {
      for (const doc of documents) {
        if (doc.doc_type) {
          const docId = uuidv4();
          await conn.query(CREATE_EMPLOYEE_DOCUMENT, [
            docId,
            id,
            doc.doc_type,
            doc.file_path || "", // Allow saving without file path
          ]);
        }
      }
    }

    // Insert employment history if provided
    if (employment_history && Array.isArray(employment_history)) {
      for (const history of employment_history) {
        const historyId = uuidv4();
        await conn.query(CREATE_EMPLOYEE_HISTORY, [
          historyId,
          id,
          history.company_name || "",
          history.job_title || "",
          history.start_date || null,
          history.end_date || null,
          history.last_ctc || "",
          history.responsibilities || "",
          history.reason_for_leaving || "",
        ]);
      }
    }

    // Insert performance parameters if provided
    if (employeeData.performanceParameters && Array.isArray(employeeData.performanceParameters)) {
      for (const param of employeeData.performanceParameters) {
        if (param.paramName || param.param_name) {
          const paramId = uuidv4();
          await conn.query(CREATE_EMPLOYEE_PERFORMANCE_PARAMETER, [
            paramId,
            id,
            param.paramName || param.param_name || "",
            param.idealValue || param.ideal_value || "",
          ]);
        }
      }
    }

    await conn.commit();
    return { id };
  } catch (err: any) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function update_employee_service(id: string, employeeData: any) {
  const {
    name,
    designation,
    department,
    dob,
    join_date,
    work_location,
    gender,
    contact_no,
    email,
    address,
    bank_name,
    bank_ifsc,
    bank_acc_no,
    pf_uan,
    aadhar_no,
    pan_no,
    documents,
    employment_history,
  } = employeeData;

  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    // Build UPDATE query dynamically to only update provided fields
    const fieldsToUpdate: string[] = [];
    const values: any[] = [];

    if (name !== undefined) {
      fieldsToUpdate.push("name = ?");
      values.push(name);
    }
    if (designation !== undefined) {
      fieldsToUpdate.push("designation = ?");
      values.push(designation || null);
    }
    if (department !== undefined) {
      fieldsToUpdate.push("department = ?");
      values.push(department || null);
    }
    if (dob !== undefined) {
      fieldsToUpdate.push("dob = ?");
      values.push(dob || null);
    }
    if (join_date !== undefined) {
      fieldsToUpdate.push("join_date = ?");
      values.push(join_date || null);
    }
    if (work_location !== undefined) {
      fieldsToUpdate.push("work_location = ?");
      values.push(work_location || null);
    }
    if (gender !== undefined) {
      fieldsToUpdate.push("gender = ?");
      values.push(gender || null);
    }
    if (contact_no !== undefined) {
      fieldsToUpdate.push("contact_no = ?");
      values.push(contact_no || null);
    }
    if (email !== undefined) {
      fieldsToUpdate.push("email = ?");
      values.push(email || null);
    }
    if (address !== undefined) {
      fieldsToUpdate.push("address = ?");
      values.push(address || null);
    }
    if (bank_name !== undefined) {
      fieldsToUpdate.push("bank_name = ?");
      values.push(bank_name || null);
    }
    if (bank_ifsc !== undefined) {
      fieldsToUpdate.push("bank_ifsc = ?");
      values.push(bank_ifsc || null);
    }
    if (bank_acc_no !== undefined) {
      fieldsToUpdate.push("bank_acc_no = ?");
      values.push(bank_acc_no || null);
    }
    if (pf_uan !== undefined) {
      fieldsToUpdate.push("pf_uan = ?");
      values.push(pf_uan || null);
    }
    if (aadhar_no !== undefined) {
      fieldsToUpdate.push("aadhar_no = ?");
      values.push(aadhar_no || null);
    }
    if (pan_no !== undefined) {
      fieldsToUpdate.push("pan_no = ?");
      values.push(pan_no || null);
    }

    // Only update if there are fields to update
    if (fieldsToUpdate.length > 0) {
      values.push(id); // Add id for WHERE clause
      const updateQuery = `UPDATE employees SET ${fieldsToUpdate.join(", ")} WHERE id = ?`;
      await conn.query(updateQuery, values);
    }

    // Handle documents (only if documents are provided)
    if (documents !== undefined) {
      await conn.query(DELETE_EMPLOYEE_DOCUMENT.replace("WHERE id = ?", `WHERE employee_id = ?`), [id]);
      if (Array.isArray(documents) && documents.length > 0) {
        for (const doc of documents) {
          if (doc.doc_type) {
            const docId = uuidv4();
            await conn.query(CREATE_EMPLOYEE_DOCUMENT, [docId, id, doc.doc_type, doc.file_path || ""]);
          }
        }
      }
    }

    // Handle employment history (only if employment_history is provided)
    if (employment_history !== undefined) {
      await conn.query(DELETE_EMPLOYEE_HISTORY.replace("WHERE id = ?", `WHERE employee_id = ?`), [id]);
      if (Array.isArray(employment_history) && employment_history.length > 0) {
        for (const history of employment_history) {
          const historyId = uuidv4();
          await conn.query(CREATE_EMPLOYEE_HISTORY, [
            historyId,
            id,
            history.company_name || "",
            history.job_title || "",
            history.start_date || null,
            history.end_date || null,
            history.last_ctc || "",
            history.responsibilities || "",
            history.reason_for_leaving || "",
          ]);
        }
      }
    }

    // Handle performance parameters (only if performanceParameters is provided)
    if (employeeData.performanceParameters !== undefined) {
      await conn.query(DELETE_EMPLOYEE_PERFORMANCE_PARAMETERS.replace("WHERE id = ?", `WHERE employee_id = ?`), [id]);
      if (Array.isArray(employeeData.performanceParameters) && employeeData.performanceParameters.length > 0) {
        for (const param of employeeData.performanceParameters) {
          if (param.paramName || param.param_name) {
            const paramId = uuidv4();
            await conn.query(CREATE_EMPLOYEE_PERFORMANCE_PARAMETER, [
              paramId,
              id,
              param.paramName || param.param_name || "",
              param.idealValue || param.ideal_value || "",
            ]);
          }
        }
      }
    }

    await conn.commit();
  } catch (err: any) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function delete_employee_service(id: string) {
  await db.query(DELETE_EMPLOYEE, [id]);
}

