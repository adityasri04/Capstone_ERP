import { Router } from "express";
import asyncHandler from "express-async-handler";
import {
  get_daily_attendances_handler,
  get_daily_attendance_by_id_handler,
  create_daily_attendance_handler,
  update_daily_attendance_handler,
  delete_daily_attendance_handler,
  get_monthly_attendances_handler,
  get_monthly_attendance_by_id_handler,
  create_monthly_attendance_handler,
  update_monthly_attendance_handler,
  delete_monthly_attendance_handler,
} from "./handler";
import preAuthorize from "../../common/preAuthorize";
import { entities } from "../../constants/entities";
import { rights } from "../../constants/rights";

let router = Router();

// Daily Attendance Routes
router.get(
  "/daily",
  preAuthorize(entities.ATTENDANCE.code, rights.VIEW.code),
  asyncHandler(get_daily_attendances_handler)
);

router.get(
  "/daily/:id",
  preAuthorize(entities.ATTENDANCE.code, rights.VIEW.code),
  asyncHandler(get_daily_attendance_by_id_handler)
);

router.post(
  "/daily",
  preAuthorize(entities.ATTENDANCE.code, rights.CREATE.code),
  asyncHandler(create_daily_attendance_handler)
);

router.put(
  "/daily/:id",
  preAuthorize(entities.ATTENDANCE.code, rights.UPDATE.code),
  asyncHandler(update_daily_attendance_handler)
);

router.delete(
  "/daily/:id",
  preAuthorize(entities.ATTENDANCE.code, rights.DELETE.code),
  asyncHandler(delete_daily_attendance_handler)
);

// Monthly Attendance Routes
router.get(
  "/monthly",
  preAuthorize(entities.ATTENDANCE.code, rights.VIEW.code),
  asyncHandler(get_monthly_attendances_handler)
);

router.get(
  "/monthly/:id",
  preAuthorize(entities.ATTENDANCE.code, rights.VIEW.code),
  asyncHandler(get_monthly_attendance_by_id_handler)
);

router.post(
  "/monthly",
  preAuthorize(entities.ATTENDANCE.code, rights.CREATE.code),
  asyncHandler(create_monthly_attendance_handler)
);

router.put(
  "/monthly/:id",
  preAuthorize(entities.ATTENDANCE.code, rights.UPDATE.code),
  asyncHandler(update_monthly_attendance_handler)
);

router.delete(
  "/monthly/:id",
  preAuthorize(entities.ATTENDANCE.code, rights.DELETE.code),
  asyncHandler(delete_monthly_attendance_handler)
);

export default router;

