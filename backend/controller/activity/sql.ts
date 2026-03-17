export const CREATE_STEP = `
  INSERT INTO production_steps (step_name)
  VALUES (?)
  ON DUPLICATE KEY UPDATE step_name = step_name
`;

export const CREATE_ACTIVITY = `
  INSERT INTO step_activities (activity_number, activity_name, step_name)
  VALUES (?, ?, ?)
`;

export const GET_ALL_STEPS = `
  SELECT DISTINCT step_name 
  FROM production_steps 
  ORDER BY step_name
`;

export const GET_STEP_WITH_ACTIVITIES = `
  SELECT 
    ps.step_name,
    sa.activity_number,
    sa.activity_name
  FROM production_steps ps
  LEFT JOIN step_activities sa ON ps.step_name = sa.step_name
  WHERE ps.step_name = ?
  ORDER BY sa.activity_number
`;

export const GET_ALL_STEPS_WITH_ACTIVITIES = `
  SELECT 
    ps.step_name,
    sa.activity_number,
    sa.activity_name
  FROM production_steps ps
  LEFT JOIN step_activities sa ON ps.step_name = sa.step_name
  ORDER BY ps.step_name, sa.activity_number
`;

export const GET_ACTIVITY_BY_NUMBER = `
  SELECT 
    sa.activity_number,
    sa.activity_name,
    sa.step_name
  FROM step_activities sa
  WHERE sa.activity_number = ?
`;

export const UPDATE_ACTIVITY = `
  UPDATE step_activities 
  SET activity_name = ?, step_name = ?
  WHERE activity_number = ?
`;

export const DELETE_ACTIVITY = `
  DELETE FROM step_activities 
  WHERE activity_number = ?
`;

export const DELETE_STEP = `
  DELETE FROM production_steps 
  WHERE step_name = ?
`;

export const GET_ACTIVITIES_BY_STEP = `
  SELECT 
    activity_number,
    activity_name,
    step_name
  FROM step_activities
  WHERE step_name = ?
  ORDER BY activity_number
`;

export const GET_MAX_ACTIVITY_NUMBER = `
  SELECT COALESCE(MAX(activity_number), 0) as max_number 
  FROM step_activities
`;

export const CHECK_STEP_EXISTS = `
  SELECT COUNT(*) as count 
  FROM production_steps 
  WHERE step_name = ?
`;

export const CHECK_ACTIVITY_EXISTS = `
  SELECT COUNT(*) as count 
  FROM step_activities 
  WHERE activity_number = ?
`;

export const GET_ACTIVITIES_COUNT_BY_STEP = `
  SELECT COUNT(*) as count 
  FROM step_activities 
  WHERE step_name = ?
`;