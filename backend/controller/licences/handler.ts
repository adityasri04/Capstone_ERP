// FILE: backend/controller/licences/handler.ts

import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

// A generic handler that determines the holder type from the route
const handleLicenceRequest = (holderType: 'Vendor' | 'Contractor') => {
  return {
    get: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const holderId = Number(req.params.vendorId || req.params.contractorId);
        if (isNaN(holderId)) {
          res.status(400).send({ message: `Invalid ${holderType} ID.` });
        } else {
          const licences = await service.getLicencesForHolderService(holderId, holderType);
          res.send(getSuccess(licences));
        }
      } catch (err) {
        next(err);
      }
    },
    create: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const holderId = Number(req.params.vendorId || req.params.contractorId);
        if (isNaN(holderId)) {
          res.status(400).send({ message: `Invalid ${holderType} ID.` });
        } else {
          await service.createLicenceForHolderService(holderId, holderType, req.body);
          res.send(getSuccess("Licence added successfully."));
        }
      } catch (err) {
        next(err);
      }
    }
  };
};

export const vendorLicenceHandler = handleLicenceRequest('Vendor');
export const contractorLicenceHandler = handleLicenceRequest('Contractor');
