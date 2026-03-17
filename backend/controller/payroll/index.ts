import express from "express";
import * as handler from "./handler";
import authMiddleware from "../../common/authMiddleware";
import * as service from "./service";

const router = express.Router();

// Initialize payroll module on startup
service.initializePayrollModule().catch((err) => {
  console.error("Failed to initialize payroll module:", err);
});

// Payroll Employees
router.get("/employees", authMiddleware, handler.get_payroll_employees_handler);
router.get("/employees/:id", authMiddleware, handler.get_payroll_employee_by_id_handler);
router.post("/employees", authMiddleware, handler.create_payroll_employee_handler);
router.put("/employees/:id", authMiddleware, handler.update_payroll_employee_handler);
router.delete("/employees/:id", authMiddleware, handler.delete_payroll_employee_handler);

// Payroll Labour
router.get("/labour", authMiddleware, handler.get_payroll_labour_handler);
router.get("/labour/:id", authMiddleware, handler.get_payroll_labour_by_id_handler);
router.post("/labour", authMiddleware, handler.create_payroll_labour_handler);
router.put("/labour/:id", authMiddleware, handler.update_payroll_labour_handler);
router.delete("/labour/:id", authMiddleware, handler.delete_payroll_labour_handler);

// Pay Details
router.get("/pay-details", authMiddleware, handler.get_pay_details_handler);
router.get("/pay-details/employee/:employeeId", authMiddleware, handler.get_pay_details_by_employee_id_handler);
router.get("/pay-details/:id", authMiddleware, handler.get_pay_details_by_id_handler);
router.post("/pay-details", authMiddleware, handler.create_or_update_pay_details_handler);
router.put("/pay-details/:id", authMiddleware, handler.update_pay_details_handler);

// Advance Ledger
router.get("/advance-ledger", authMiddleware, handler.get_advance_ledger_handler);
router.get("/advance-ledger/:id", authMiddleware, handler.get_advance_ledger_by_id_handler);
router.post("/advance-ledger", authMiddleware, handler.create_advance_ledger_handler);
router.put("/advance-ledger/:id", authMiddleware, handler.update_advance_ledger_handler);
router.delete("/advance-ledger/:id", authMiddleware, handler.delete_advance_ledger_handler);

// Payslips
router.get("/payslips", authMiddleware, handler.get_payslips_handler);
router.get("/payslips/:id", authMiddleware, handler.get_payslip_by_id_handler);
router.post("/payslips", authMiddleware, handler.create_payslip_handler);
router.put("/payslips/:id", authMiddleware, handler.update_payslip_handler);

export default router;

