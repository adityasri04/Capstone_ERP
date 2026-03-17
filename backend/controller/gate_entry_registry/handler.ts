import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import * as service from "./service";
import { getException } from "../../utils/httpErrors";
import { getSuccess, getCreated } from "../../utils/httpResponses";

export const createGateEntry = asyncHandler(async (req: Request, res: Response) => {
    try {
        const gateEntry = await service.createGateEntryService(req.body);
        res.status(201).json(getCreated(gateEntry, "Gate entry created successfully"));
    } catch (error: any) {
        console.error("Error in createGateEntry handler:", error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json(getException("Entry ID already exists"));
        } else {
            res.status(500).json(getException("Failed to create gate entry"));
        }
    }
});

export const getAllGateEntries = asyncHandler(async (req: Request, res: Response) => {
    try {
        const gateEntries = await service.getAllGateEntriesService();
        res.status(200).json(getSuccess(gateEntries, "Gate entries fetched successfully"));
    } catch (error: any) {
        console.error("Error in getAllGateEntries handler:", error);
        res.status(500).json(getException("Failed to fetch gate entries"));
    }
});

export const getGateEntryById = asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const gateEntry = await service.getGateEntryByIdService(parseInt(id));
        
        if (!gateEntry) {
            res.status(404).json(getException("Gate entry not found"));
            return;
        }
        
        res.status(200).json(getSuccess(gateEntry, "Gate entry fetched successfully"));
    } catch (error: any) {
        console.error("Error in getGateEntryById handler:", error);
        res.status(500).json(getException("Failed to fetch gate entry"));
    }
});

export const updateGateEntry = asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const gateEntry = await service.updateGateEntryService(parseInt(id), req.body);
        
        if (gateEntry.affectedRows === 0) {
            res.status(404).json(getException("Gate entry not found"));
            return;
        }
        
        res.status(200).json(getSuccess(gateEntry, "Gate entry updated successfully"));
    } catch (error: any) {
        console.error("Error in updateGateEntry handler:", error);
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json(getException("Entry ID already exists"));
        } else {
            res.status(500).json(getException("Failed to update gate entry"));
        }
    }
});

export const deleteGateEntry = asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const result = await service.deleteGateEntryService(parseInt(id));
        
        if (result.affectedRows === 0) {
            res.status(404).json(getException("Gate entry not found"));
            return;
        }
        
        res.status(200).json(getSuccess({ id: parseInt(id) }, "Gate entry deleted successfully"));
    } catch (error: any) {
        console.error("Error in deleteGateEntry handler:", error);
        res.status(500).json(getException("Failed to delete gate entry"));
    }
});

export const getGateEntriesByStatus = asyncHandler(async (req: Request, res: Response) => {
    try {
        const { status } = req.params;
        const gateEntries = await service.getGateEntriesByStatusService(status);
        res.status(200).json(getSuccess(gateEntries, "Gate entries fetched successfully"));
    } catch (error: any) {
        console.error("Error in getGateEntriesByStatus handler:", error);
        res.status(500).json(getException("Failed to fetch gate entries"));
    }
});

export const getGateEntriesByEntryType = asyncHandler(async (req: Request, res: Response) => {
    try {
        const { entryType } = req.params;
        const gateEntries = await service.getGateEntriesByEntryTypeService(entryType);
        res.status(200).json(getSuccess(gateEntries, "Gate entries fetched successfully"));
    } catch (error: any) {
        console.error("Error in getGateEntriesByEntryType handler:", error);
        res.status(500).json(getException("Failed to fetch gate entries"));
    }
});

export const searchGateEntries = asyncHandler(async (req: Request, res: Response) => {
    try {
        const { q } = req.query;
        if (!q || typeof q !== 'string') {
            res.status(400).json(getException("Search query is required"));
            return;
        }
        
        const gateEntries = await service.searchGateEntriesService(q);
        res.status(200).json(getSuccess(gateEntries, "Search results fetched successfully"));
    } catch (error: any) {
        console.error("Error in searchGateEntries handler:", error);
        res.status(500).json(getException("Failed to search gate entries"));
    }
});
