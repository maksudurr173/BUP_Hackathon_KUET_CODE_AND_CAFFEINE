from dataclasses import dataclass
from gridwise.models import InterpretedDirective, OptimizeRequest

HOURS = 24


@dataclass
class CompiledConstraints:
    avail_solar: list[float]
    max_charge: list[float]
    max_discharge: list[float]
    min_energy: list[float]
    max_grid: list[float | None]


def _hour_range(start: int | None, end: int | None) -> range:
    s = 0 if start is None else start
    e = 23 if end is None else end
    return range(s, e + 1) if s <= e else range(0, HOURS)


def compile_constraints(
    req: OptimizeRequest, directives: list[InterpretedDirective]
) -> CompiledConstraints:
    avail_solar = list(req.solar)
    max_charge = [req.battery.max_charge_kwh] * HOURS
    max_discharge = [req.battery.max_discharge_kwh] * HOURS
    min_energy = [req.battery.min_energy_kwh] * HOURS
    max_grid: list[float | None] = [None] * HOURS

    for d in directives:
        if not d.applies or d.directive_type == "no_op":
            continue
        hrs = _hour_range(d.start_hour, d.end_hour)
        if d.directive_type == "solar_reduction" and d.value is not None:
            factor = max(0.0, 1.0 - d.value / 100.0)
            for h in hrs:
                avail_solar[h] *= factor
        elif d.directive_type == "minimum_battery_reserve" and d.value is not None:
            for h in hrs:
                min_energy[h] = max(min_energy[h], d.value)
        elif d.directive_type == "no_charge_window":
            for h in hrs:
                max_charge[h] = 0.0
        elif d.directive_type == "no_discharge_window":
            for h in hrs:
                max_discharge[h] = 0.0
        elif d.directive_type == "max_grid_window" and d.value is not None:
            for h in hrs:
                max_grid[h] = d.value if max_grid[h] is None else min(max_grid[h], d.value)

    return CompiledConstraints(
        avail_solar=avail_solar,
        max_charge=max_charge,
        max_discharge=max_discharge,
        min_energy=min_energy,
        max_grid=max_grid,
    )
