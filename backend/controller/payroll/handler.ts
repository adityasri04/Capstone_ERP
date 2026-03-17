import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getNotFound } from "../../utils/httpErrors";
import { getSuccess, getCreated } from "../../utils/httpResponses";
import {
  CreatePayrollEmployeeRequest,
  UpdatePayrollEmployeeRequest,
  CreatePayrollLabourRequest,
  UpdatePayrollLabourRequest,
  CreatePayDetailsRequest,
  UpdatePayDetailsRequest,
  CreateAdvanceLedgerRequest,
  UpdateAdvanceLedgerRequest,
  CreatePayslipRequest,
  UpdatePayslipRequest,
} from "../../types/payroll";

// Payroll Employees
export async function get_payroll_employees_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const month_year = req.query.month_year as string | undefined;
    const employee_id = req.query.employee_id as string | undefined;
    const filters = { month_year, employee_id };
    const data = await service.fetch_payroll_employees(filters);
    res.json(getSuccess(data));
  } catch (error) {
    next(error);
  }
}

export async function get_payroll_employee_by_id_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = await service.fetch_payroll_employee(id);
    if (!data) {
      return next(getNotFound("Payroll employee not found"));
    }
    res.json(getSuccess(data));
  } catch (error) {
    next(error);
  }
}

export async function create_payroll_employee_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const payload: CreatePayrollEmployeeRequest = req.body;
    const data = await service.create_payroll_employee(payload);
    res.status(201).json(getCreated(data, "Payroll employee created"));
  } catch (error) {
    next(error);
  }
}

export async function update_payroll_employee_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const payload: UpdatePayrollEmployeeRequest = req.body;
    const data = await service.update_payroll_employee(id, payload);
    res.json(getSuccess(data, "Payroll employee updated"));
  } catch (error) {
    next(error);
  }
}

export async function delete_payroll_employee_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await service.delete_payroll_employee(id);
    res.json(getSuccess(null, "Payroll employee deleted successfully"));
  } catch (error) {
    next(error);
  }
}

// Payroll Labour
export async function get_payroll_labour_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const month_year = req.query.month_year as string | undefined;
    const employee_id = req.query.employee_id as string | undefined;
    const filters = { month_year, employee_id };
    const data = await service.fetch_payroll_labour(filters);
    res.json(getSuccess(data));
  } catch (error) {
    next(error);
  }
}

export async function get_payroll_labour_by_id_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = await service.fetch_payroll_labour_by_id(id);
    if (!data) {
      return next(getNotFound("Payroll labour not found"));
    }
    res.json(getSuccess(data));
  } catch (error) {
    next(error);
  }
}

export async function create_payroll_labour_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const payload: CreatePayrollLabourRequest = req.body;
    const data = await service.create_payroll_labour(payload);
    res.status(201).json(getCreated(data, "Payroll labour created"));
  } catch (error) {
    next(error);
  }
}

export async function update_payroll_labour_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const payload: UpdatePayrollLabourRequest = req.body;
    const data = await service.update_payroll_labour(id, payload);
    res.json(getSuccess(data, "Payroll labour updated"));
  } catch (error) {
    next(error);
  }
}

export async function delete_payroll_labour_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await service.delete_payroll_labour(id);
    res.json(getSuccess(null, "Payroll labour deleted successfully"));
  } catch (error) {
    next(error);
  }
}

// Pay Details
export async function get_pay_details_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await service.fetch_pay_details();
    res.json(getSuccess(data));
  } catch (error) {
    next(error);
  }
}

export async function get_pay_details_by_employee_id_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { employeeId } = req.params;
    const data = await service.fetch_pay_details_by_employee_id(employeeId);
    if (!data) {
      // Return default structure with employee data instead of 404
      const defaultData = await service.get_default_pay_details_for_employee(employeeId);
      return res.json(getSuccess(defaultData));
    }
    res.json(getSuccess(data));
  } catch (error) {
    next(error);
  }
}

export async function get_pay_details_by_id_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = await service.fetch_pay_details_by_id(id);
    if (!data) {
      return next(getNotFound("Pay details not found"));
    }
    res.json(getSuccess(data));
  } catch (error) {
    next(error);
  }
}

export async function create_or_update_pay_details_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const payload: CreatePayDetailsRequest = req.body;
    const data = await service.create_or_update_pay_details(payload);
    res.json(getSuccess(data, "Pay details saved"));
  } catch (error) {
    next(error);
  }
}

export async function update_pay_details_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const payload: UpdatePayDetailsRequest = req.body;
    const data = await service.update_pay_details(id, payload);
    res.json(getSuccess(data, "Pay details updated"));
  } catch (error) {
    next(error);
  }
}

// Advance Ledger
export async function get_advance_ledger_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const employee_id = req.query.employee_id as string | undefined;
    const filters = { employee_id };
    const data = await service.fetch_advance_ledger(filters);
    res.json(getSuccess(data));
  } catch (error) {
    next(error);
  }
}

export async function get_advance_ledger_by_id_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = await service.fetch_advance_ledger_by_id(id);
    if (!data) {
      return next(getNotFound("Advance ledger not found"));
    }
    res.json(getSuccess(data));
  } catch (error) {
    next(error);
  }
}

export async function create_advance_ledger_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const payload: CreateAdvanceLedgerRequest = req.body;
    const data = await service.create_advance_ledger(payload);
    res.status(201).json(getCreated(data, "Advance ledger created"));
  } catch (error) {
    next(error);
  }
}

export async function update_advance_ledger_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const payload: UpdateAdvanceLedgerRequest = req.body;
    const data = await service.update_advance_ledger(id, payload);
    res.json(getSuccess(data, "Advance ledger updated"));
  } catch (error) {
    next(error);
  }
}

export async function delete_advance_ledger_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await service.delete_advance_ledger(id);
    res.json(getSuccess(null, "Advance ledger deleted successfully"));
  } catch (error) {
    next(error);
  }
}

// Payslips
export async function get_payslips_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const month_year = req.query.month_year as string | undefined;
    const employee_id = req.query.employee_id as string | undefined;
    const type = req.query.type as string | undefined;
    const filters = { month_year, employee_id, type };
    const data = await service.fetch_payslips(filters);
    res.json(getSuccess(data));
  } catch (error) {
    next(error);
  }
}

export async function get_payslip_by_id_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = await service.fetch_payslip_by_id(id);
    if (!data) {
      return next(getNotFound("Payslip not found"));
    }
    res.json(getSuccess(data));
  } catch (error) {
    next(error);
  }
}

export async function create_payslip_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const payload: CreatePayslipRequest = req.body;
    const data = await service.create_payslip(payload);
    res.status(201).json(getCreated(data, "Payslip created"));
  } catch (error) {
    next(error);
  }
}

export async function update_payslip_handler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const payload: UpdatePayslipRequest = req.body;
    const data = await service.update_payslip(id, payload);
    res.json(getSuccess(data, "Payslip updated"));
  } catch (error) {
    next(error);
  }
}

