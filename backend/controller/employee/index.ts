import { Router } from "express";
import asyncHandler from "express-async-handler";
import {
  get_employee_by_id,
  get_employees,
  create_employee,
  delete_employee,
  update_employee,
} from "./handler";
import preAuthorize from "../../common/preAuthorize";
import { entities } from "../../constants/entities";
import { rights } from "../../constants/rights";

let router = Router();

router.get(
  "/",
  preAuthorize(entities.EMPLOYEES.code, rights.VIEW.code),
  asyncHandler(get_employees),
);

router.get(
  "/:id",
  preAuthorize(entities.EMPLOYEES.code, rights.VIEW.code),
  asyncHandler(get_employee_by_id),
);

router.post(
  "/",
  preAuthorize(entities.EMPLOYEES.code, rights.CREATE.code),
  asyncHandler(create_employee),
);

router.put(
  "/:id",
  preAuthorize(entities.EMPLOYEES.code, rights.UPDATE.code),
  asyncHandler(update_employee),
);

router.delete(
  "/:id",
  preAuthorize(entities.EMPLOYEES.code, rights.DELETE.code),
  asyncHandler(delete_employee),
);

export default router;

