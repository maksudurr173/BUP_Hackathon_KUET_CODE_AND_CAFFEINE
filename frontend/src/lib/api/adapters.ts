import { BackendOptimizeRequest, UIScenarioInput } from "@/types/gridwise";

export function toBackendOptimizeRequest(ui: UIScenarioInput): BackendOptimizeRequest {
  const sorted = [...ui.hours].sort((a, b) => a.hour - b.hour);
  return {
    scenario_id: ui.scenario_id.trim() || "CAMPUS-01",
    demand: sorted.map((h) => Number(h.demand_kwh) || 0),
    solar: sorted.map((h) => Number(h.solar_kwh) || 0),
    tariff: sorted.map((h) => Number(h.tariff_bdt_per_kwh) || 0),
    battery: {
      capacity_kwh: Number(ui.battery.capacity_kwh),
      max_charge_kwh: Number(ui.battery.max_charge_kwh_per_hour),
      max_discharge_kwh: Number(ui.battery.max_discharge_kwh_per_hour),
      initial_energy_kwh: Number(ui.battery.initial_energy_kwh),
      min_energy_kwh: Number(ui.battery.minimum_energy_kwh),
    },
    operator_notes: ui.operator_notes
      .map((n) => n.trim())
      .filter((n) => n.length > 0)
      .slice(0, 3),
  };
}
