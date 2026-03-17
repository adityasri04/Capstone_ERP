export interface PM {
  id: string;
  bom_id: string;
  SO_id: number | string;
  customer_name: string;
  company_name: string;
  product_name?: string;
  plan_name?: string;
  steps_count?: number;
  completed_steps?: number;
  status?: 'pending' | 'completed' | 'in_progress';
  plan_start_date?: string;
  plan_end_date?: string;
}

export interface PMStep {
  step_id: number;
  plan_id: number;
  step_name: string;
  step_order: number;
  inhouse: 'Yes' | 'No';
  parameter_qty: number;
  uom: string;
  step_status: 'pending' | 'completed';
  inhouse_location_area_operator_name?: string;
  inhouse_start_date?: string;
  inhouse_end_date?: string;
  wo_number?: string;
  mat_dispatch_date?: string;
  contractor_name?: string;
  mat_received_date?: string;
  wo_date?: string;
  // Parameter-based tracking
  total_params: number;
  completed_params: number;
  // Quantity tracking (for display only)
  completed_qty?: number;
}

export interface PMParameter {
  production_parameter_id: number;
  step_id: number;
  param_name: string;
  param_value: string;
  actual_value?: string;
  production_parameter_type: 'step' | 'stage_input' | 'stage_output';
  check_box: 'Yes' | 'No';
}

export interface PMDailyLog {
  log_id: number;
  step_id: number;
  log_date: string;
  daily_qty: number;
  remarks?: string;
}

export interface PMStepWithDetails extends PMStep {
  parameters: PMParameter[];
  dailyLogs: PMDailyLog[];
}

export interface PMStepProgress {
  log_date: string;
  daily_completed: number;
  cumulative_completed: number;
}

export interface PMSummary {
  total_plans: number;
  completed_plans: number;
  total_steps: number;
  completed_steps: number;
  total_log_entries: number;
}

export interface PMRecentLog extends PMDailyLog {
  step_name: string;
  plan_id: number;
  plan_name: string;
  bom_product_id: string;
  bom_id: string;
  product_name: string;
}


export interface ProductionParameter {
  production_parameter_id: number;
  step_id: number;
  param_name: string;
  param_value: string;
  actual_value?: string;
  production_parameter_type: "step" | "stage_input" | "stage_output";
  check_box: "Yes" | "No";
}