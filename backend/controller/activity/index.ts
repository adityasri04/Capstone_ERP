import { Router } from "express";
import * as handler from "./handler";

const router = Router();

// Step routes
router.post("/steps", handler.createStepWithActivitiesHandler); // Create step with activities
router.get("/steps", handler.getAllStepsHandler); // Get all step names
router.get("/steps/with-activities", handler.getAllStepsWithActivitiesHandler); // Get all steps with activities
router.get("/steps/:stepName", handler.getStepWithActivitiesHandler); // Get specific step with activities
router.get("/steps/:stepName/activities", handler.getActivitiesByStepHandler); // Get activities by step
router.delete("/steps/:stepName", handler.deleteStepHandler); // Delete step and its activities

// Activity routes
router.post("/activities", handler.createActivityHandler); // Create single activity
router.get("/activities/:activityNumber", handler.getActivityByIdHandler); // Get specific activity
router.put("/activities/:activityNumber", handler.updateActivityHandler); // Update activity
router.delete("/activities/:activityNumber", handler.deleteActivityHandler); // Delete activity

export default router;