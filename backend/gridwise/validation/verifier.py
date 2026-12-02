import math
from gridwise.directives.engine import CompiledConstraints
from gridwise.models import HourlyPlanEntry, OptimizeRequest

TOL = 1e-2


class VerificationError(Exception):
    pass


def verify_and_summarize(
    req: OptimizeRequest,
    constraints: CompiledConstraints,
    plan: list[HourlyPlanEntry],
) -> tuple[float, float, float]:
    if len(plan) != 24:
        raise VerificationError("Schedule must contain exactly 24 hourly entries.")

    prev_e = req.battery.initial_energy_kwh
    total_grid = 0.0
    total_cost = 0.0
    peak_grid = 0.0

    for h, entry in enumerate(plan):
        if entry.hour != h:
            raise VerificationError(f"Hour ordering mismatch: expected {h}, got {entry.hour}.")

        vals = [
            entry.grid_kwh,
            entry.solar_used_kwh,
            entry.battery_kwh,
            entry.battery_energy_after_kwh,
        ]
        if any(not math.isfinite(v) or v < -TOL for v in vals):
            raise VerificationError(f"Non-finite or negative value detected at hour {h:02d}.")

        charge = entry.battery_kwh if entry.battery_action == "charge" else 0.0
        discharge = entry.battery_kwh if entry.battery_action == "discharge" else 0.0

        # 1. Energy balance
        lhs = entry.grid_kwh + entry.solar_used_kwh + discharge
        rhs = req.demand[h] + charge
        if abs(lhs - rhs) > TOL:
            raise VerificationError(f"Energy conservation failed at hour {h:02d}: {lhs:.4f} != {rhs:.4f}.")

        # 2. Battery transition
        expected_e = prev_e + charge - discharge
        if abs(entry.battery_energy_after_kwh - expected_e) > TOL:
            raise VerificationError(f"Battery state transition failed at hour {h:02d}.")

        # 3. Physical & directive bounds
        if entry.solar_used_kwh > constraints.avail_solar[h] + TOL:
            raise VerificationError(f"Solar usage exceeds available solar at hour {h:02d}.")
        if charge > constraints.max_charge[h] + TOL:
            raise VerificationError(f"Battery charge exceeds limit at hour {h:02d}.")
        if discharge > constraints.max_discharge[h] + TOL:
            raise VerificationError(f"Battery discharge exceeds limit at hour {h:02d}.")
        if constraints.max_grid[h] is not None and entry.grid_kwh > constraints.max_grid[h] + TOL:
            raise VerificationError(f"Grid import exceeds directive cap at hour {h:02d}.")
        if entry.battery_energy_after_kwh > req.battery.capacity_kwh + TOL:
            raise VerificationError(f"Battery capacity exceeded at hour {h:02d}.")
        if entry.battery_energy_after_kwh < constraints.min_energy[h] - TOL:
            raise VerificationError(f"Battery minimum reserve violated at hour {h:02d}.")

        prev_e = entry.battery_energy_after_kwh
        total_grid += entry.grid_kwh
        total_cost += entry.grid_kwh * req.tariff[h]
        peak_grid = max(peak_grid, entry.grid_kwh)

    # 4. End-of-day neutrality
    if abs(prev_e - req.battery.initial_energy_kwh) > TOL:
        raise VerificationError("End-of-day battery neutrality violated.")

    return round(total_grid, 4), round(total_cost, 2), round(peak_grid, 4)
