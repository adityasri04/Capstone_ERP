import { Router } from 'express';
import authMiddleware from '../../common/authMiddleware';
import {
  getLeavePolicyConfigs,
  getLeavePolicyConfigByType,
  getLeavePolicyConfigById,
  createLeavePolicyConfig,
  updateLeavePolicyConfig,
  deleteLeavePolicyConfig,
  getYearlyWorkingDays,
  getYearlyWorkingDaysByYear,
  createOrUpdateYearlyWorkingDays,
  updateYearlyWorkingDays,
  getEmployeeLeaveBalances,
  getEmployeeLeaveBalanceById,
  getLabourLeaveBalances,
  getLabourLeaveBalanceById,
  getLeaveDeductionLogs,
  calculateLateMarkDeductions,
} from './handler';
import { initializeLeavePolicyModule } from './service';

const router = Router();

// Initialize module on load
initializeLeavePolicyModule().catch(console.error);

// Policy Configuration Routes
router.get('/policy-config', authMiddleware, getLeavePolicyConfigs);
router.get('/policy-config/type/:employee_type', authMiddleware, getLeavePolicyConfigByType);
router.get('/policy-config/:id', authMiddleware, getLeavePolicyConfigById);
router.post('/policy-config', authMiddleware, createLeavePolicyConfig);
router.put('/policy-config/:id', authMiddleware, updateLeavePolicyConfig);
router.delete('/policy-config/:id', authMiddleware, deleteLeavePolicyConfig);

// Yearly Working Days Routes
router.get('/yearly-working-days', authMiddleware, getYearlyWorkingDays);
router.get('/yearly-working-days/year/:year', authMiddleware, getYearlyWorkingDaysByYear);
router.post('/yearly-working-days', authMiddleware, createOrUpdateYearlyWorkingDays);
router.put('/yearly-working-days/:id', authMiddleware, updateYearlyWorkingDays);

// Employee Leave Balance Routes
router.get('/employee-leave-balance', authMiddleware, getEmployeeLeaveBalances);
router.get('/employee-leave-balance/:id', authMiddleware, getEmployeeLeaveBalanceById);

// Labour Leave Balance Routes
router.get('/labour-leave-balance', authMiddleware, getLabourLeaveBalances);
router.get('/labour-leave-balance/:id', authMiddleware, getLabourLeaveBalanceById);

// Leave Deduction Log Routes
router.get('/leave-deduction-logs', authMiddleware, getLeaveDeductionLogs);

// Auto-calculation Routes
router.post('/calculate-late-mark-deductions', authMiddleware, calculateLateMarkDeductions);

export default router;

