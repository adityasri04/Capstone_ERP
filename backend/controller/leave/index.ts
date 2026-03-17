import { Router } from "express";
import authMiddleware from "../../common/authMiddleware";
import { createLeave, getLeaves, getLeaveById, updateLeave, deleteLeave, updateLeaveStatus } from "./handler";

const router = Router();

router.post("/", authMiddleware, createLeave);
router.get("/", authMiddleware, getLeaves);
router.get("/:id", authMiddleware, getLeaveById);
router.put("/:id", authMiddleware, updateLeave);
router.delete("/:id", authMiddleware, deleteLeave);
router.patch("/:id/status", authMiddleware, updateLeaveStatus);

export default router;


