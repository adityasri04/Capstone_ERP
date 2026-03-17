import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";
import preAuthorize from "../../common/preAuthorize";
import { entities } from "../../constants/entities";
import { rights } from "../../constants/rights";

const router = Router();

// ==================== Quality Master Endpoints ====================

router.get(
  "/master",
  preAuthorize(entities.QUALITY_MASTER.code, rights.VIEW.code),
  asyncHandler(handler.getAllQuality)
);

router.get(
  "/master/:id",
  preAuthorize(entities.QUALITY_MASTER.code, rights.VIEW.code),
  asyncHandler(handler.getQualityById)
);

router.post(
  "/master",
  preAuthorize(entities.QUALITY_MASTER.code, rights.CREATE.code),
  asyncHandler(handler.createQuality)
);

router.put(
  "/master/:id",
  preAuthorize(entities.QUALITY_MASTER.code, rights.UPDATE.code),
  asyncHandler(handler.updateQuality)
);

router.delete(
  "/master/:id",
  preAuthorize(entities.QUALITY_MASTER.code, rights.DELETE.code),
  asyncHandler(handler.deleteQuality)
);

router.delete(
  "/master/:id/parameter/:parameterId",
  preAuthorize(entities.QUALITY_MASTER.code, rights.DELETE.code),
  asyncHandler(handler.deleteQualityParameter)
);

router.get(
  "/master/search/items",
  preAuthorize(entities.QUALITY_MASTER.code, rights.VIEW.code),
  asyncHandler(handler.searchItemMaster)
);

// ==================== Quality Reports Endpoints ====================

router.get(
  "/reports/sales-orders",
  preAuthorize(entities.QUALITY_MASTER.code, rights.VIEW.code),
  asyncHandler(handler.getSalesOrdersWithCompletedItems)
);

router.get(
  "/reports/sales-orders/:salesOrderId/items",
  preAuthorize(entities.QUALITY_MASTER.code, rights.VIEW.code),
  asyncHandler(handler.getCompletedItemsBySalesOrder)
);

router.put(
  "/reports/:id",
  preAuthorize(entities.QUALITY_MASTER.code, rights.UPDATE.code),
  asyncHandler(handler.updateQualityReport)
);

export default router;
