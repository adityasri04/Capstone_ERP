// backend/controller/contractors/handler.ts

import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

export async function getAllContractors(req: Request, res: Response, next: NextFunction) {
    try {
        const status = req.query.status as 'Yes' | 'No' | undefined;
        const contractors = await service.getAllContractorsService(status);
        res.send(getSuccess(contractors));
    } catch (err) {
        next(err);
    }
}

export async function getContractorById(req: Request, res: Response, next: NextFunction) {
    try {
        const contractor = await service.getContractorByIdService(Number(req.params.id));
        res.send(getSuccess(contractor));
    } catch (err) {
        next(err);
    }
}

export async function createContractor(req: Request, res: Response, next: NextFunction) {
    try {
        await service.createContractorService(req.body);
        res.send(getSuccess("Contractor created successfully."));
    } catch (err) {
        next(err);
    }
}

export async function updateContractor(req: Request, res: Response, next: NextFunction) {
    try {
        await service.updateContractorService(Number(req.params.id), req.body);
        res.send(getSuccess("Contractor updated successfully."));
    } catch (err) {
        next(err);
    }
}

export async function approveContractor(req: Request, res: Response, next: NextFunction) {
    try {
        await service.approveContractorService(Number(req.params.id));
        res.send(getSuccess("Contractor approved."));
    } catch (err) {
        next(err);
    }
}

export async function deleteContractor(req: Request, res: Response, next: NextFunction) {
    try {
        await service.deleteContractorService(Number(req.params.id));
        res.send(getSuccess("Contractor deleted successfully."));
    } catch (err) {
        next(err);
    }
}


// --- History handlers ---
export async function getHistoryForContractor(req: Request, res: Response, next: NextFunction) {
    try {
        const contractorId = Number(req.params.contractorId);
        if (isNaN(contractorId)) {
            res.status(400).send({ message: "Invalid contractor ID." });
        } else {
            const history = await service.getHistoryForContractorService(contractorId);
            res.send(getSuccess(history));
        }
    } catch (err) {
        next(err);
    }
}

export async function addHistoryRecord(req: Request, res: Response, next: NextFunction) {
    try {
        const contractorId = Number(req.params.contractorId);
        if (isNaN(contractorId)) {
            res.status(400).send({ message: "Invalid contractor ID." });
        } else {
            await service.addHistoryRecordService(contractorId, req.body);
            res.send(getSuccess("History record added successfully."));
        }
    } catch (err) {
        next(err);
    }
}
