export interface ProductionStep {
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
  completed_qty?: number;
  parameters?: ProductionStepParameter[];
  daily_logs?: ProductionDailyLog[];
}

export interface ProductionStepParameter {
  production_parameter_id: number;
  step_id: number;
  param_name: string;
  param_value: string;
  actual_value?: string;
  production_parameter_type: 'step' | 'stage_input' | 'stage_output';
  check_box: 'Yes' | 'No';
}

export interface ProductionDailyLog {
  log_id: number;
  step_id: number;
  log_date: string;
  daily_qty: number;
  remarks?: string;
}

export interface ProductionPlan {
  plan_id: number;
  bom_product_id: string;
  plan_name: string;
  production_completed: 'Yes' | 'No';
  product_quantity?: number;
  product_name?: string;
  customer_name?: string;
  company_name?: string;
  steps?: ProductionStep[];
  step_count?: number;
  completed_steps?: number;
  total_steps?: number;
  earliest_start_date?: string;
  latest_end_date?: string;
  start_date?: string;
  end_date?: string;
}

export interface PP {
  id: number;
  bom_id: string;
  SO_id: number;
  product_name: string;
  plan_name: string;
  steps_count: number;
  completed_steps: number;
  status: 'pending' | 'completed' | 'in_progress';
  plan_start_date?: string;
  plan_end_date?: string;
}