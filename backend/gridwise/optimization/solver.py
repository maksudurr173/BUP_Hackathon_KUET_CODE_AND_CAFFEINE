import numpy as np
from scipy.optimize import linprog
from gridwise.directives.engine import HOURS, CompiledConstraints
from gridwise.models import HourlyPlanEntry, OptimizeRequest

EPS = 1e-6  # Tie-breaker discouraging simultaneous charge & discharge


class OptimizationError(Exception):
    pass


def solve_dispatch(
    req: OptimizeRequest,
    constraints: CompiledConstraints,
    timeout_sec: float = 10.0,
) -> list[HourlyPlanEntry]:
    H = HOURS
    # Decision vector: [g_0..23, s_0..23, c_0..23, d_0..23, e_0..23] (120 variables)
    c = np.zeros(5 * H)
    c[0:H] = req.tariff
    c[2 * H : 4 * H] = EPS

    bounds: list[tuple[float, float | None]] = []
    bounds.extend((0.0, constraints.max_grid[h]) for h in range(H))
    bounds.extend((0.0, constraints.avail_solar[h]) for h in range(H))
    bounds.extend((0.0, constraints.max_charge[h]) for h in range(H))
    bounds.extend((0.0, constraints.max_discharge[h]) for h in range(H))

    for h in range(H):
        if h == H - 1:
            if req.battery.initial_energy_kwh < constraints.min_energy[h]:
                raise OptimizationError(
                    "Infeasible: end-of-day minimum reserve exceeds initial battery energy."
                )
            bounds.append((req.battery.initial_energy_kwh, req.battery.initial_energy_kwh))
        else:
            if constraints.min_energy[h] > req.battery.capacity_kwh:
                raise OptimizationError(
                    f"Infeasible: minimum battery reserve exceeds capacity at hour {h:02d}."
                )
            bounds.append((constraints.min_energy[h], req.battery.capacity_kwh))

    A_eq = np.zeros((2 * H, 5 * H))
    b_eq = np.zeros(2 * H)

    for h in range(H):
        # Energy conservation: Grid + Solar - Charge + Discharge = Demand
        A_eq[h, h] = 1.0
        A_eq[h, H + h] = 1.0
        A_eq[h, 2 * H + h] = -1.0
        A_eq[h, 3 * H + h] = 1.0
        b_eq[h] = req.demand[h]

        # Battery transition: E[h] - E[h-1] - Charge + Discharge = 0
        row = H + h
        A_eq[row, 4 * H + h] = 1.0
        A_eq[row, 2 * H + h] = -1.0
        A_eq[row, 3 * H + h] = 1.0
        if h == 0:
            b_eq[row] = req.battery.initial_energy_kwh
        else:
            A_eq[row, 4 * H + h - 1] = -1.0
            b_eq[row] = 0.0

    res = linprog(
        c,
        A_eq=A_eq,
        b_eq=b_eq,
        bounds=bounds,
        method="highs",
        options={"time_limit": timeout_sec},
    )
    if not res.success or res.x is None:
        raise OptimizationError(f"HiGHS solver could not find a feasible schedule: {res.message}")

    x = res.x
    plan: list[HourlyPlanEntry] = []
    for h in range(H):
        g_val = round(float(x[h]), 4)
        s_val = round(float(x[H + h]), 4)
        ch_val = round(float(x[2 * H + h]), 4)
        dis_val = round(float(x[3 * H + h]), 4)
        e_val = round(float(x[4 * H + h]), 4)

        if ch_val > 1e-4:
            action, b_kwh = "charge", ch_val
        elif dis_val > 1e-4:
            action, b_kwh = "discharge", dis_val
        else:
            action, b_kwh = "idle", 0.0

        plan.append(
            HourlyPlanEntry(
                hour=h,
                grid_kwh=g_val,
                solar_used_kwh=s_val,
                battery_action=action,
                battery_kwh=b_kwh,
                battery_energy_after_kwh=e_val,
            )
        )
    return plan
