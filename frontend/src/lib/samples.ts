import { UIScenarioInput } from "@/types/gridwise";

const baseSolar = [0, 0, 0, 0, 0, 0, 12, 35, 68, 95, 118, 130, 126, 112, 92, 64, 32, 10, 0, 0, 0, 0, 0, 0];
const baseDemand = [85, 80, 78, 76, 82, 95, 115, 140, 165, 180, 190, 195, 185, 180, 175, 170, 165, 175, 190, 185, 160, 135, 110, 95];
const baseTariff = [6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 7.5, 8.5, 9.0, 9.0, 9.5, 9.5, 9.5, 9.0, 9.0, 8.5, 9.5, 13.5, 14.5, 14.5, 13.5, 11.0, 7.5, 6.5];

export const SAMPLE_SCENARIOS: { name: string; description: string; data: UIScenarioInput }[] = [
  {
    name: "Standard Weekday Campus",
    description: "Balanced midday solar with evening peak tariff and reserve directive.",
    data: {
      scenario_id: "CAMPUS-WEEKDAY-01",
      hours: Array.from({ length: 24 }, (_, hour) => ({
        hour,
        demand_kwh: baseDemand[hour],
        solar_kwh: baseSolar[hour],
        tariff_bdt_per_kwh: baseTariff[hour],
      })),
      battery: {
        capacity_kwh: 220,
        initial_energy_kwh: 100,
        minimum_energy_kwh: 30,
        max_charge_kwh_per_hour: 50,
        max_discharge_kwh_per_hour: 50,
      },
      operator_notes: [
        "Keep at least 60 kWh in the battery from 18:00 to 21:00.",
        "Reduce solar availability by 30% between 1 PM and 4 PM.",
      ],
    },
  },
  {
    name: "Peak Grid Cap & No-Charge Window",
    description: "Strict grid import ceiling during evening peak with morning charge lockout.",
    data: {
      scenario_id: "CAMPUS-PEAK-CAP-02",
      hours: Array.from({ length: 24 }, (_, hour) => ({
        hour,
        demand_kwh: Math.round(baseDemand[hour] * 0.9),
        solar_kwh: baseSolar[hour],
        tariff_bdt_per_kwh: baseTariff[hour],
      })),
      battery: {
        capacity_kwh: 250,
        initial_energy_kwh: 120,
        minimum_energy_kwh: 40,
        max_charge_kwh_per_hour: 60,
        max_discharge_kwh_per_hour: 60,
      },
      operator_notes: [
        "Limit grid import to 150 kWh from 17:00 to 21:00.",
        "Do not charge the battery between 9 AM and 11 AM.",
      ],
    },
  },
];
