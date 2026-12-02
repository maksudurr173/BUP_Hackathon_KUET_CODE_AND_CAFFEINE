import math
from typing import Literal
from pydantic import BaseModel, Field, model_validator

DirectiveType = Literal[
    "solar_reduction",
    "minimum_battery_reserve",
    "no_charge_window",
    "no_discharge_window",
    "max_grid_window",
    "no_op",
]


class BatteryConfig(BaseModel):
    capacity_kwh: float = Field(..., gt=0, le=1_000_000)
    max_charge_kwh: float = Field(..., ge=0, le=1_000_000)
    max_discharge_kwh: float = Field(..., ge=0, le=1_000_000)
    initial_energy_kwh: float = Field(..., ge=0, le=1_000_000)
    min_energy_kwh: float = Field(..., ge=0, le=1_000_000)

    @model_validator(mode="after")
    def check_bounds(self) -> "BatteryConfig":
        if self.min_energy_kwh > self.capacity_kwh:
            raise ValueError("min_energy_kwh cannot exceed capacity_kwh.")
        if not (self.min_energy_kwh <= self.initial_energy_kwh <= self.capacity_kwh):
            raise ValueError("initial_energy_kwh must be between min_energy_kwh and capacity_kwh.")
        return self


class OptimizeRequest(BaseModel):
    scenario_id: str = Field(..., min_length=1, max_length=64, pattern=r"^[A-Za-z0-9_\-\. ]+$")
    demand: list[float] = Field(..., min_length=24, max_length=24)
    solar: list[float] = Field(..., min_length=24, max_length=24)
    tariff: list[float] = Field(..., min_length=24, max_length=24)
    battery: BatteryConfig
    operator_notes: list[str] = Field(default_factory=list, max_length=3)

    @model_validator(mode="after")
    def check_arrays(self) -> "OptimizeRequest":
        for name, arr in [("demand", self.demand), ("solar", self.solar), ("tariff", self.tariff)]:
            for v in arr:
                if not math.isfinite(v) or v < 0:
                    raise ValueError(f"{name} values must be finite and non-negative.")
        return self


class InterpretedDirective(BaseModel):
    original_note: str
    directive_type: DirectiveType
    applies: bool
    start_hour: int | None = Field(default=None, ge=0, le=23)
    end_hour: int | None = Field(default=None, ge=0, le=23)
    value: float | None = None
    explanation: str


class HourlyPlanEntry(BaseModel):
    hour: int = Field(..., ge=0, le=23)
    grid_kwh: float
    solar_used_kwh: float
    battery_action: Literal["charge", "discharge", "idle"]
    battery_kwh: float
    battery_energy_after_kwh: float


class OptimizeResponse(BaseModel):
    scenario_id: str
    directive_interpretation: list[InterpretedDirective]
    hourly_plan: list[HourlyPlanEntry]
    total_grid_kwh: float
    total_cost_bdt: float
    peak_grid_kwh: float
    plan_summary: str
