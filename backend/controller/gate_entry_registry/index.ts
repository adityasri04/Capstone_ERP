import { Router } from "express";
import * as handler from "./handler";

const router = Router();

// GET routes
router.get("/", handler.getAllGateEntries);
router.get("/search", handler.searchGateEntries);
router.get("/status/:status", handler.getGateEntriesByStatus);
router.get("/entry-type/:entryType", handler.getGateEntriesByEntryType);
router.get("/:id", handler.getGateEntryById);

// POST routes
router.post("/", handler.createGateEntry);

// PUT routes
router.put("/:id", handler.updateGateEntry);

// DELETE routes
router.delete("/:id", handler.deleteGateEntry);

export default router;
