export type DirectiveType =
  | "solar_reduction"
  | "minimum_battery_reserve"
  | "no_charge_window"
  | "no_discharge_window"
  | "max_grid_window"
  | "no_op";

export interface HourlyInputRow {
  hour: number;
  demand_kwh: number;
  solar_kwh: number;
  tariff_bdt_per_kwh: number;
}

export interface UIScenarioInput {
  scenario_id: string;
  hours: HourlyInputRow[];
  battery: {
    capacity_kwh: number;
    initial_energy_kwh: number;
    minimum_energy_kwh: number;
    max_charge_kwh_per_hour: number;
    max_discharge_kwh_per_hour: number;
  };
  operator_notes: string[];
}

export interface BackendOptimizeRequest {
  scenario_id: string;
  demand: number[];
  solar: number[];
  tariff: number[];
  battery: {
    capacity_kwh: number;
    max_charge_kwh: number;
    max_discharge_kwh: number;
    initial_energy_kwh: number;
    min_energy_kwh: number;
  };
  operator_notes: string[];
}

export interface InterpretedDirective {
  original_note: string;
  directive_type: DirectiveType;
  applies: boolean;
  start_hour: number | null;
  end_hour: number | null;
  value: number | null;
  explanation: string;
}

export interface HourlyPlanEntry {
  hour: number;
  grid_kwh: number;
  solar_used_kwh: number;
  battery_action: "charge" | "discharge" | "idle";
  battery_kwh: number;
  battery_energy_after_kwh: number;
}

export interface OptimizeResponse {
  scenario_id: string;
  directive_interpretation: InterpretedDirective[];
  hourly_plan: HourlyPlanEntry[];
  total_grid_kwh: number;
  total_cost_bdt: number;
  peak_grid_kwh: number;
  plan_summary: string;
}

export interface StoredScenarioRun {
  id: string;
  timestamp: string;
  input: UIScenarioInput;
  result: OptimizeResponse;
}

export interface SystemStatusResponse {
  status: string;
  llm_circuit_breaker: string;
  safe_mode: boolean;
  auth_enabled: boolean;
  solver: string;
  timestamp: string;
}

export interface SecurityEvent {
  timestamp: string;
  severity: string;
  component: string;
  reason: string;
  action: string;
  request_id: string;
}
