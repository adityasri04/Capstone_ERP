// FILE: backend/controller/licences/index.ts (The Router)

import { Router } from "express";
import asyncHandler from "express-async-handler";
import * as handler from "./handler";

const vendorRouter = Router({ mergeParams: true });
vendorRouter.get("/", asyncHandler(handler.vendorLicenceHandler.get));
vendorRouter.post("/", asyncHandler(handler.vendorLicenceHandler.create));

const contractorRouter = Router({ mergeParams: true });
contractorRouter.get("/", asyncHandler(handler.contractorLicenceHandler.get));
contractorRouter.post("/", asyncHandler(handler.contractorLicenceHandler.create));

// Export both routers to be used in their respective parent routers
export { vendorRouter, contractorRouter };
