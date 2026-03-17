import { RowDataPacket, ResultSetHeader } from "mysql2";
import db from "../../utils/db";
import * as sql from "./sql";

interface Activity {
  activity_number: number;
  activity_name: string;
  step_name: string;
}

interface StepWithActivities {
  step_name: string;
  activities: Activity[];
}

// Create a new step with activities
export async function createStepWithActivities(
  stepName: string,
  activities: { activity_name: string }[]
): Promise<{ step_name: string; activities: Activity[] }> {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    // Create the step
    await connection.query(sql.CREATE_STEP, [stepName]);

    // Get the next activity number
    const [maxResult] = await connection.query<RowDataPacket[]>(
      sql.GET_MAX_ACTIVITY_NUMBER
    );
    let nextActivityNumber = (maxResult[0]?.max_number || 0) + 1;

    // Create activities
    const createdActivities: Activity[] = [];
    for (const activity of activities) {
      await connection.query(sql.CREATE_ACTIVITY, [
        nextActivityNumber,
        activity.activity_name,
        stepName,
      ]);
      
      createdActivities.push({
        activity_number: nextActivityNumber,
        activity_name: activity.activity_name,
        step_name: stepName,
      });
      
      nextActivityNumber++;
    }

    await connection.commit();

    return {
      step_name: stepName,
      activities: createdActivities,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Get all steps
export async function getAllSteps(): Promise<string[]> {
  const [rows] = await db.query<RowDataPacket[]>(sql.GET_ALL_STEPS);
  return rows.map((row) => row.step_name);
}

// Get all steps with their activities
export async function getAllStepsWithActivities(): Promise<StepWithActivities[]> {
  const [rows] = await db.query<RowDataPacket[]>(sql.GET_ALL_STEPS_WITH_ACTIVITIES);

  const stepsMap = new Map<string, Activity[]>();

  rows.forEach((row) => {
    if (!stepsMap.has(row.step_name)) {
      stepsMap.set(row.step_name, []);
    }
    
    if (row.activity_number) {
      stepsMap.get(row.step_name)!.push({
        activity_number: row.activity_number,
        activity_name: row.activity_name,
        step_name: row.step_name,
      });
    }
  });

  return Array.from(stepsMap.entries()).map(([step_name, activities]) => ({
    step_name,
    activities,
  }));
}

// Get a specific step with activities
export async function getStepWithActivities(stepName: string): Promise<StepWithActivities | null> {
  const [rows] = await db.query<RowDataPacket[]>(
    sql.GET_STEP_WITH_ACTIVITIES,
    [stepName]
  );

  if (rows.length === 0) {
    return null;
  }

  const activities: Activity[] = rows
    .filter((row) => row.activity_number)
    .map((row) => ({
      activity_number: row.activity_number,
      activity_name: row.activity_name,
      step_name: row.step_name,
    }));

  return {
    step_name: stepName,
    activities,
  };
}

// Get activities by step name
export async function getActivitiesByStep(stepName: string): Promise<Activity[]> {
  const [rows] = await db.query<RowDataPacket[]>(
    sql.GET_ACTIVITIES_BY_STEP,
    [stepName]
  );
  return rows as Activity[];
}

// Get a specific activity
export async function getActivityById(activityNumber: number): Promise<Activity | null> {
  const [rows] = await db.query<RowDataPacket[]>(
    sql.GET_ACTIVITY_BY_NUMBER,
    [activityNumber]
  );
  
  if (rows.length === 0) {
    return null;
  }
  
  return rows[0] as Activity;
}

// Create a single activity under existing step
export async function createActivity(
  activityName: string,
  stepName: string
): Promise<Activity> {
  // Check if step exists
  const [stepCheck] = await db.query<RowDataPacket[]>(
    sql.CHECK_STEP_EXISTS,
    [stepName]
  );

  if (stepCheck[0].count === 0) {
    // Create step if it doesn't exist
    await db.query(sql.CREATE_STEP, [stepName]);
  }

  // Get next activity number
  const [maxResult] = await db.query<RowDataPacket[]>(
    sql.GET_MAX_ACTIVITY_NUMBER
  );
  const activityNumber = (maxResult[0]?.max_number || 0) + 1;

  // Create activity
  await db.query(sql.CREATE_ACTIVITY, [
    activityNumber,
    activityName,
    stepName,
  ]);

  return {
    activity_number: activityNumber,
    activity_name: activityName,
    step_name: stepName,
  };
}

// Update an activity
export async function updateActivity(
  activityNumber: number,
  activityName: string,
  stepName: string
): Promise<boolean> {
  // Check if new step exists, create if not
  const [stepCheck] = await db.query<RowDataPacket[]>(
    sql.CHECK_STEP_EXISTS,
    [stepName]
  );

  if (stepCheck[0].count === 0) {
    await db.query(sql.CREATE_STEP, [stepName]);
  }

  const [result] = await db.query<ResultSetHeader>(sql.UPDATE_ACTIVITY, [
    activityName,
    stepName,
    activityNumber,
  ]);

  return result.affectedRows > 0;
}

// Delete an activity
export async function deleteActivity(activityNumber: number): Promise<boolean> {
  const [result] = await db.query<ResultSetHeader>(sql.DELETE_ACTIVITY, [
    activityNumber,
  ]);

  return result.affectedRows > 0;
}

// Delete a step and all its activities
export async function deleteStep(stepName: string): Promise<boolean> {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Delete all activities for this step
    await connection.query(`DELETE FROM step_activities WHERE step_name = ?`, [
      stepName,
    ]);

    // Delete the step
    const [result] = await connection.query<ResultSetHeader>(sql.DELETE_STEP, [
      stepName,
    ]);

    await connection.commit();

    return result.affectedRows > 0;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}