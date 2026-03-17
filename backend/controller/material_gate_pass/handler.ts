import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import * as service from "./service";
import { getException } from "../../utils/httpErrors";
import { getSuccess, getCreated } from "../../utils/httpResponses";

export const createMaterialGatePass = asyncHandler(async (req: Request, res: Response) => {
    try {
        const result = await service.createMaterialGatePassService(req.body);
        res.status(201).json(getCreated(result, "Material Gate Pass created successfully"));
    } catch (error: any) {
        console.error("Error in createMaterialGatePass handler:", error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json(getException("Pass ID already exists"));
        } else {
            res.status(500).json(getException("Failed to create Material Gate Pass"));
        }
    }
});

export const getAllMaterialGatePasses = asyncHandler(async (req: Request, res: Response) => {
    try {
        const result = await service.getAllMaterialGatePassesService();
        res.status(200).json(getSuccess(result, "Material Gate Passes fetched successfully"));
    } catch (error: any) {
        console.error("Error in getAllMaterialGatePasses handler:", error);
        res.status(500).json(getException("Failed to fetch Material Gate Passes"));
    }
});

export const getMaterialGatePassById = asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const result = await service.getMaterialGatePassByIdService(parseInt(id));
        if (result) {
            res.status(200).json(getSuccess(result, "Material Gate Pass fetched successfully"));
        } else {
            res.status(404).json(getException("Material Gate Pass not found"));
        }
    } catch (error: any) {
        console.error("Error in getMaterialGatePassById handler:", error);
        res.status(500).json(getException("Failed to fetch Material Gate Pass"));
    }
});

export const updateMaterialGatePass = asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const result = await service.updateMaterialGatePassService(parseInt(id), req.body);
        if (result.affectedRows > 0) {
            res.status(200).json(getSuccess(result, "Material Gate Pass updated successfully"));
        } else {
            res.status(404).json(getException("Material Gate Pass not found or no changes made"));
        }
    } catch (error: any) {
        console.error("Error in updateMaterialGatePass handler:", error);
        res.status(500).json(getException("Failed to update Material Gate Pass"));
    }
});

export const deleteMaterialGatePass = asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const result = await service.deleteMaterialGatePassService(parseInt(id));
        if (result.affectedRows > 0) {
            res.status(200).json(getSuccess(result, "Material Gate Pass deleted successfully"));
        } else {
            res.status(404).json(getException("Material Gate Pass not found"));
        }
    } catch (error: any) {
        console.error("Error in deleteMaterialGatePass handler:", error);
        res.status(500).json(getException("Failed to delete Material Gate Pass"));
    }
});

export const getMaterialGatePassesByStatus = asyncHandler(async (req: Request, res: Response) => {
    try {
        const { status } = req.params;
        const result = await service.getMaterialGatePassesByStatusService(status);
        res.status(200).json(getSuccess(result, "Material Gate Passes fetched by status successfully"));
    } catch (error: any) {
        console.error("Error in getMaterialGatePassesByStatus handler:", error);
        res.status(500).json(getException("Failed to fetch Material Gate Passes by status"));
    }
});

export const getMaterialGatePassesByPassType = asyncHandler(async (req: Request, res: Response) => {
    try {
        const { passType } = req.params;
        const result = await service.getMaterialGatePassesByPassTypeService(passType);
        res.status(200).json(getSuccess(result, "Material Gate Passes fetched by pass type successfully"));
    } catch (error: any) {
        console.error("Error in getMaterialGatePassesByPassType handler:", error);
        res.status(500).json(getException("Failed to fetch Material Gate Passes by pass type"));
    }
});

export const searchMaterialGatePasses = asyncHandler(async (req: Request, res: Response) => {
    try {
        const { q } = req.query;
        if (!q) {
            res.status(400).json(getException("Search term is required"));
            return;
        }
        const result = await service.searchMaterialGatePassesService(q as string);
        res.status(200).json(getSuccess(result, "Material Gate Passes searched successfully"));
    } catch (error: any) {
        console.error("Error in searchMaterialGatePasses handler:", error);
        res.status(500).json(getException("Failed to search Material Gate Passes"));
    }
});