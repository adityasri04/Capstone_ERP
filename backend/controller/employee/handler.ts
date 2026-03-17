import { getBadRequest, getNotFound } from "../../utils/httpErrors";
import { getSuccess } from "../../utils/httpResponses";
import {
  create_employee_service,
  delete_employee_service,
  fetch_employee,
  fetch_employees,
  update_employee_service,
} from "./services";

// Helper function to extract date part from ISO string or return as is
const extractDate = (dateValue: any) => {
  if (!dateValue) return null;
  if (typeof dateValue === 'string' && dateValue.includes('T')) {
    // Extract just the date part from ISO string (YYYY-MM-DD)
    return dateValue.split('T')[0];
  }
  return dateValue;
};

export async function get_employees(_req: any, res: any, next: any) {
  try {
    const employees = await fetch_employees();
    res.json(getSuccess(employees));
  } catch (err) {
    next(err);
  }
}

export async function get_employee_by_id(req: any, res: any, next: any) {
  try {
    const employee = await fetch_employee(req.params.id);
    if (!employee) {
      return next(getNotFound("Employee not found"));
    }
    res.json(getSuccess(employee));
  } catch (err) {
    next(err);
  }
}

export async function create_employee(req: any, res: any, next: any) {
  try {
    const employeeData = req.body;

    // Map employment history from camelCase to snake_case
    const mappedEmploymentHistory = (employeeData.employmentHistory || []).map((hist: any) => ({
      company_name: hist.companyName || hist.company_name || "",
      job_title: hist.jobTitle || hist.job_title || "",
      start_date: extractDate(hist.startDate || hist.start_date),
      end_date: extractDate(hist.endDate || hist.end_date),
      last_ctc: hist.lastCtc || hist.last_ctc || "",
      responsibilities: hist.responsibilities || "",
      reason_for_leaving: hist.reasonForLeaving || hist.reason_for_leaving || "",
    }));

    // Map documents from camelCase to snake_case
    const mappedDocuments = (employeeData.documents || []).map((doc: any) => ({
      doc_type: doc.docType || doc.doc_type || "",
      file_path: doc.file_path || "", // Files need to be uploaded separately
    }));

    // Map performance parameters from camelCase to snake_case
    const mappedPerformanceParams = (employeeData.performanceParameters || []).map((param: any) => ({
      paramName: param.paramName || param.param_name || "",
      idealValue: param.idealValue || param.ideal_value || "",
    }));

    // Map frontend form fields to database fields
    const mappedData = {
      name: employeeData.name,
      designation: employeeData.designation,
      department: employeeData.department,
      dob: extractDate(employeeData.dob),
      join_date: extractDate(employeeData.joinDate || employeeData.join_date),
      work_location: employeeData.workLocation || employeeData.work_location || "",
      gender: employeeData.gender || "",
      contact_no: employeeData.contactNo || employeeData.contact_no || "",
      email: employeeData.email || "",
      address: employeeData.address || "",
      bank_name: employeeData.bankName || employeeData.bank_name || "",
      bank_ifsc: employeeData.bankIfsc || employeeData.bank_ifsc || "",
      bank_acc_no: employeeData.bankAccNo || employeeData.bank_acc_no || "",
      pf_uan: employeeData.pfUan || employeeData.pf_uan || "",
      aadhar_no: employeeData.aadharNo || employeeData.aadhar_no || "",
      pan_no: employeeData.panNo || employeeData.pan_no || "",
      documents: mappedDocuments,
      employment_history: mappedEmploymentHistory,
      performanceParameters: mappedPerformanceParams,
    };

    const result = await create_employee_service(mappedData);
    res.json(getSuccess({ id: result.id }));
  } catch (err) {
    next(err);
  }
}

export async function update_employee(req: any, res: any, next: any) {
  try {
    const id = req.params.id;
    const employeeData = req.body;

    // Build mapped data, only including fields that are actually provided
    const mappedData: any = {};

    // Only include fields that are provided (not undefined)
    if (employeeData.name !== undefined) mappedData.name = employeeData.name;
    if (employeeData.designation !== undefined) mappedData.designation = employeeData.designation;
    if (employeeData.department !== undefined) mappedData.department = employeeData.department;
    if (employeeData.dob !== undefined) mappedData.dob = extractDate(employeeData.dob);
    if (employeeData.joinDate !== undefined || employeeData.join_date !== undefined) {
      mappedData.join_date = extractDate(employeeData.joinDate || employeeData.join_date);
    }
    if (employeeData.workLocation !== undefined || employeeData.work_location !== undefined) {
      mappedData.work_location = employeeData.workLocation || employeeData.work_location;
    }
    if (employeeData.gender !== undefined) mappedData.gender = employeeData.gender;
    if (employeeData.contactNo !== undefined || employeeData.contact_no !== undefined) {
      mappedData.contact_no = employeeData.contactNo || employeeData.contact_no;
    }
    if (employeeData.email !== undefined) mappedData.email = employeeData.email;
    if (employeeData.address !== undefined) mappedData.address = employeeData.address;
    if (employeeData.bankName !== undefined || employeeData.bank_name !== undefined) {
      mappedData.bank_name = employeeData.bankName || employeeData.bank_name;
    }
    if (employeeData.bankIfsc !== undefined || employeeData.bank_ifsc !== undefined) {
      mappedData.bank_ifsc = employeeData.bankIfsc || employeeData.bank_ifsc;
    }
    if (employeeData.bankAccNo !== undefined || employeeData.bank_acc_no !== undefined) {
      mappedData.bank_acc_no = employeeData.bankAccNo || employeeData.bank_acc_no;
    }
    if (employeeData.pfUan !== undefined || employeeData.pf_uan !== undefined) {
      mappedData.pf_uan = employeeData.pfUan || employeeData.pf_uan;
    }
    if (employeeData.aadharNo !== undefined || employeeData.aadhar_no !== undefined) {
      mappedData.aadhar_no = employeeData.aadharNo || employeeData.aadhar_no;
    }
    if (employeeData.panNo !== undefined || employeeData.pan_no !== undefined) {
      mappedData.pan_no = employeeData.panNo || employeeData.pan_no;
    }

    // Handle arrays only if provided
    if (employeeData.employmentHistory !== undefined) {
      mappedData.employment_history = (employeeData.employmentHistory || []).map((hist: any) => ({
        company_name: hist.companyName || hist.company_name || "",
        job_title: hist.jobTitle || hist.job_title || "",
        start_date: extractDate(hist.startDate || hist.start_date),
        end_date: extractDate(hist.endDate || hist.end_date),
        last_ctc: hist.lastCtc || hist.last_ctc || "",
        responsibilities: hist.responsibilities || "",
        reason_for_leaving: hist.reasonForLeaving || hist.reason_for_leaving || "",
      }));
    }

    if (employeeData.documents !== undefined) {
      mappedData.documents = (employeeData.documents || []).map((doc: any) => ({
        doc_type: doc.docType || doc.doc_type || "",
        file_path: doc.file_path || "",
      }));
    }

    if (employeeData.performanceParameters !== undefined) {
      mappedData.performanceParameters = (employeeData.performanceParameters || []).map((param: any) => ({
        paramName: param.paramName || param.param_name || "",
        idealValue: param.idealValue || param.ideal_value || "",
      }));
    }

    await update_employee_service(id, mappedData);
    res.json(getSuccess("Employee updated"));
  } catch (err) {
    next(err);
  }
}

export async function delete_employee(req: any, res: any, next: any) {
  try {
    const id = req.params.id;
    if (!id) {
      return next(getBadRequest("Employee id is required"));
    }
    await delete_employee_service(id);
    res.json(getSuccess("Employee deleted"));
  } catch (err) {
    next(err);
  }
}

