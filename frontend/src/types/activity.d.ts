export interface Activity {
  id?: string | number;
  activity_number: number;
  activity_name: string;
  step_name: string;
}

export interface StepWithActivities {
  step_name: string;
  activities: Activity[];
}

// Type for table display
export interface ActivityTableRow {
  id: string;
  item_name: string;
  activities: Activity[];
  activity_count: number;
}