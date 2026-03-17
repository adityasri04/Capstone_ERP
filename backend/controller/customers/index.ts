import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";
import preAuthorize from "../../common/preAuthorize";
import { entities } from "../../constants/entities";
import { rights } from "../../constants/rights";

const router = Router();

router.get(
  "/search",
  asyncHandler(handler.searchCustomers)
);

router.get(
  "/",
  preAuthorize(entities.CUSTOMERS.code, rights.VIEW.code),
  asyncHandler(handler.getAllCustomers)
);

router.get(
  "/dealers",
  preAuthorize(entities.CUSTOMERS.code, rights.VIEW.code),
  asyncHandler(handler.getAllDealers)
);

// End Customer routes - MUST be before /:id route to avoid route conflicts
router.post(
  "/end-customers",
  preAuthorize(entities.CUSTOMERS.code, rights.CREATE.code),
  asyncHandler(handler.createEndCustomer)
);

router.get(
  "/end-customers",
  preAuthorize(entities.CUSTOMERS.code, rights.VIEW.code),
  asyncHandler(handler.getAllEndCustomers)
);

router.get(
  "/end-customers/by-dealer",
  preAuthorize(entities.CUSTOMERS.code, rights.VIEW.code),
  asyncHandler(handler.getEndCustomersByDealer)
);

router.get(
  "/end-customers/by-customer-name",
  preAuthorize(entities.CUSTOMERS.code, rights.VIEW.code),
  asyncHandler(handler.getEndCustomersByCustomerName)
);

router.delete(
  "/end-customers/:id",
  preAuthorize(entities.CUSTOMERS.code, rights.DELETE.code),
  asyncHandler(handler.deleteEndCustomer)
);

router.post(
  "/update-summary",
  preAuthorize(entities.CUSTOMERS.code, rights.UPDATE.code),
  asyncHandler(handler.updateCustomerSummary)
);

router.get(
  "/:id/analytics",
  preAuthorize(entities.CUSTOMERS.code, rights.VIEW.code),
  asyncHandler(handler.getDealerAnalytics)
);

router.get(
  "/:id",
  preAuthorize(entities.CUSTOMERS.code, rights.VIEW.code),
  asyncHandler(handler.getCustomerById)
);
router.post(
  "/",
  preAuthorize(entities.CUSTOMERS.code, rights.CREATE.code),
  asyncHandler(handler.createCustomer)
);
router.patch(
  "/:id",
  preAuthorize(entities.CUSTOMERS.code, rights.UPDATE.code),
  asyncHandler(handler.updateCustomer)
);
router.delete(
  "/:id",
  preAuthorize(entities.CUSTOMERS.code, rights.DELETE.code),
  asyncHandler(handler.deleteCustomer)
);

export default router;
