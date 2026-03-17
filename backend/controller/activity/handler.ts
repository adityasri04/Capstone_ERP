import { Request, Response, NextFunction } from "express";
import * as service from "./services";
import { getSuccess, getCreated } from "../../utils/httpResponses";
import { getBadRequest, getNotFound } from "../../utils/httpErrors";

// Create a new step with activities
export async function createStepWithActivitiesHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { step_name, activities } = req.body;

    if (!step_name || !activities || !Array.isArray(activities) || activities.length === 0) {
      throw getBadRequest(
        "step_name and activities array are required"
      );
    }

    // Validate activities
    for (const activity of activities) {
      if (!activity.activity_name) {
        throw getBadRequest(
          "Each activity must have an activity_name"
        );
      }
    }

    const result = await service.createStepWithActivities(step_name, activities);
    
    const response = getCreated(result, "Step with activities created successfully");
    return res.status(response.status).json(response);
  } catch (error) {
    next(error);
  }
}

// Get all steps (names only)
export async function getAllStepsHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const steps = await service.getAllSteps();
    const response = getSuccess(steps, "Steps retrieved successfully");
    return res.status(response.status).json(response);
  } catch (error) {
    next(error);
  }
}

// Get all steps with their activities
export async function getAllStepsWithActivitiesHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const stepsWithActivities = await service.getAllStepsWithActivities();
    const response = getSuccess(
      stepsWithActivities,
      "Steps with activities retrieved successfully"
    );
    return res.status(response.status).json(response);
  } catch (error) {
    next(error);
  }
}

// Get a specific step with activities
export async function getStepWithActivitiesHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { stepName } = req.params;

    if (!stepName) {
      throw getBadRequest("Step name is required");
    }

    const step = await service.getStepWithActivities(stepName);

    if (!step) {
      throw getNotFound("Step not found");
    }

    const response = getSuccess(
      step,
      "Step with activities retrieved successfully"
    );
    return res.status(response.status).json(response);
  } catch (error) {
    next(error);
  }
}

// Get activities by step name
export async function getActivitiesByStepHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { stepName } = req.params;

    if (!stepName) {
      throw getBadRequest("Step name is required");
    }

    const activities = await service.getActivitiesByStep(stepName);
    const response = getSuccess(
      activities,
      "Activities retrieved successfully"
    );
    return res.status(response.status).json(response);
  } catch (error) {
    next(error);
  }
}

// Get a specific activity
export async function getActivityByIdHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const activityNumber = parseInt(req.params.activityNumber);

    if (isNaN(activityNumber)) {
      throw getBadRequest("Invalid activity number");
    }

    const activity = await service.getActivityById(activityNumber);

    if (!activity) {
      throw getNotFound("Activity not found");
    }

    const response = getSuccess(activity, "Activity retrieved successfully");
    return res.status(response.status).json(response);
  } catch (error) {
    next(error);
  }
}

// Create a single activity
export async function createActivityHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { activity_name, step_name } = req.body;

    if (!activity_name || !step_name) {
      throw getBadRequest("activity_name and step_name are required");
    }

    const activity = await service.createActivity(activity_name, step_name);

    const response = getCreated(activity, "Activity created successfully");
    return res.status(response.status).json(response);
  } catch (error) {
    next(error);
  }
}

// Update an activity
export async function updateActivityHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const activityNumber = parseInt(req.params.activityNumber);
    const { activity_name, step_name } = req.body;

    if (isNaN(activityNumber)) {
      throw getBadRequest("Invalid activity number");
    }

    if (!activity_name || !step_name) {
      throw getBadRequest("activity_name and step_name are required");
    }

    const updated = await service.updateActivity(
      activityNumber,
      activity_name,
      step_name
    );

    if (!updated) {
      throw getNotFound("Activity not found");
    }

    const response = getSuccess(null, "Activity updated successfully");
    return res.status(response.status).json(response);
  } catch (error) {
    next(error);
  }
}

// Delete an activity
export async function deleteActivityHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const activityNumber = parseInt(req.params.activityNumber);

    if (isNaN(activityNumber)) {
      throw getBadRequest("Invalid activity number");
    }

    const deleted = await service.deleteActivity(activityNumber);

    if (!deleted) {
      throw getNotFound("Activity not found");
    }

    const response = getSuccess(null, "Activity deleted successfully");
    return res.status(response.status).json(response);
  } catch (error) {
    next(error);
  }
}

// Delete a step and all its activities
export async function deleteStepHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { stepName } = req.params;

    if (!stepName) {
      throw getBadRequest("Step name is required");
    }

    const deleted = await service.deleteStep(stepName);

    if (!deleted) {
      throw getNotFound("Step not found");
    }

    const response = getSuccess(
      null,
      "Step and its activities deleted successfully"
    );
    return res.status(response.status).json(response);
  } catch (error) {
    next(error);
  }
}