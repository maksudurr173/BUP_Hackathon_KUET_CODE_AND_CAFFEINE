# GridWise System Architecture

## End-to-End Pipeline

1. **Frontend Editor (`frontend/src/app/optimize/page.tsx`)** collects a 24-hour profile (`hours[]` with demand, solar, tariff), battery parameters, and up to 3 natural-language instructions.
2. **Schema Adapter (`frontend/src/lib/api/adapters.ts`)** translates the UI-friendly hourly object array into the strict FastAPI contract (`demand[24]`, `solar[24]`, `tariff[24]`, `min_energy_kwh`, `max_charge_kwh`, `max_discharge_kwh`).
3. **Security & Validation Layer (`backend/gridwise/app/main.py`, `auth/`, `security/`)** enforces payload size limits, rate limits, RBAC, and Pydantic v2 schema bounds.
4. **Interpreter (`backend/gridwise/llm/interpreter.py`)** scans notes for prompt-injection patterns and converts them into strictly typed `InterpretedDirective` objects limited to 6 allowlisted types.
5. **Directive Engine (`backend/gridwise/directives/engine.py`)** compiles active directives into deterministic hourly bound arrays (`avail_solar`, `max_charge`, `max_discharge`, `min_energy`, `max_grid`).
6. **HiGHS LP Solver (`backend/gridwise/optimization/solver.py`)** solves a 120-variable linear program minimizing total grid electricity cost subject to energy conservation, battery dynamics, rate limits, and end-of-day battery neutrality (`E[23] == E_init`).
7. **Independent Verifier (`backend/gridwise/validation/verifier.py`)** replays the 24-hour schedule from scratch, validating every physical equation and directive bound, and independently recomputes `total_grid_kwh`, `total_cost_bdt`, and `peak_grid_kwh`.

