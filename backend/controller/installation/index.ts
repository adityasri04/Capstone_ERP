import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";
import preAuthorize from "../../common/preAuthorize";
import { entities } from "../../constants/entities";
import { rights } from "../../constants/rights";

const router = Router();

// Get sales orders with quality items
router.get(
  "/sales-orders",
  preAuthorize(entities.INSTALLATION.code, rights.VIEW.code),
  asyncHandler(handler.getSalesOrdersWithQualityItems)
);

// Get installation items by sales order
router.get(
  "/sales-orders/:salesOrderId/items",
  preAuthorize(entities.INSTALLATION.code, rights.VIEW.code),
  asyncHandler(handler.getInstallationItemsBySalesOrder)
);

// Create installation for item
router.post(
  "/",
  preAuthorize(entities.INSTALLATION.code, rights.CREATE.code),
  asyncHandler(handler.createInstallationForItem)
);

// Get installation by ID
router.get(
  "/:id",
  preAuthorize(entities.INSTALLATION.code, rights.VIEW.code),
  asyncHandler(handler.getInstallationById)
);

// Get installation steps
router.get(
  "/:id/steps",
  preAuthorize(entities.INSTALLATION.code, rights.VIEW.code),
  asyncHandler(handler.getInstallationSteps)
);

// Add installation step
router.post(
  "/:id/steps",
  preAuthorize(entities.INSTALLATION.code, rights.CREATE.code),
  asyncHandler(handler.addInstallationStep)
);

// Update installation step status
router.put(
  "/:id/steps/:stepId/status",
  preAuthorize(entities.INSTALLATION.code, rights.UPDATE.code),
  asyncHandler(handler.updateInstallationStepStatus)
);

// Update installation status
router.put(
  "/:id/status",
  preAuthorize(entities.INSTALLATION.code, rights.UPDATE.code),
  asyncHandler(handler.updateInstallationStatus)
);

// Delete installation step
router.delete(
  "/:id/steps/:stepId",
  preAuthorize(entities.INSTALLATION.code, rights.DELETE.code),
  asyncHandler(handler.deleteInstallationStep)
);

export default router;