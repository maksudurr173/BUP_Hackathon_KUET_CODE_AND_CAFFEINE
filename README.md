# GridWise — AI-Assisted Campus Energy Optimization Platform

GridWise is a decision-support and mathematical optimization platform for 24-hour campus microgrid dispatch. It translates up to three natural-language operator instructions into strictly validated operational directives, solves a deterministic Linear Program using the **HiGHS** solver, and independently verifies every physical and mathematical constraint before returning results.

> **Scope Notice:** GridWise is a decision-support and optimization platform. It does not connect to or directly actuate physical electrical infrastructure.

---

## Project Structure

```text
gridwise/
├── backend/                 # FastAPI + HiGHS LP Solver + Independent Verifier + Security
│   ├── gridwise/
│   │   ├── app/             # FastAPI entry point & middleware
│   │   ├── auth/            # JWT & API-key authentication + RBAC
│   │   ├── directives/      # Deterministic constraint compiler (6 directive types)
│   │   ├── llm/             # Natural-language interpreter + prompt-injection guardrails
│   │   ├── optimization/    # HiGHS 24-hour linear programming solver
│   │   ├── security/        # Rate limiter, safe-mode & sanitized audit log
│   │   └── validation/      # Independent 24-hour schedule replay & metric recomputation
│   ├── tests/               # Pytest optimization & security suites
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/                # Next.js (App Router) + TypeScript + Tailwind CSS + Recharts
│   └── src/
│       ├── app/             # Landing, Overview, Optimize, Results, Scenarios, System, Security
│       ├── components/      # AppShell, Logo, ThemeProvider, EnergyFlowDiagram, Charts
│       ├── lib/             # Centralized API client, schema adapters, samples, localStorage
│       └── types/           # Strict TypeScript contracts
├── docs/
│   ├── ARCHITECTURE.md
│   └── SECURITY_THREAT_MODEL.md
└── docker-compose.yml
```

---

## Quick Start (Local Development)

### 1. Run the Backend (FastAPI)

```bash
cd backend
python -m venv .venv

# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# Linux / macOS:
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env

# Run automated tests
pytest -v

# Start API server (bound to localhost by default)
uvicorn gridwise.app.main:app --reload --host 127.0.0.1 --port 8000
```

API documentation is available at `http://127.0.0.1:8000/docs`.

### 2. Run the Frontend (Next.js)

Open a second terminal:

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## API Endpoints

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Health check (`{"status": "ok"}`) |
| `POST` | `/optimize-energy` | Admin, Operator | Interpret notes, solve 24h LP, independently verify schedule |
| `GET` | `/system/status` | Admin, Operator | Circuit-breaker, safe-mode, and runtime diagnostics |
| `GET` | `/security/events` | Admin | Sanitized security audit trail |

## Supported Operational Directives

1. `solar_reduction` — Percentage reduction of available solar during a specified hour window.
2. `minimum_battery_reserve` — Raises the minimum battery state-of-charge (kWh) during a window.
3. `no_charge_window` — Prohibits battery charging during a specified hour window.
4. `no_discharge_window` — Prohibits battery discharging during a specified hour window.
5. `max_grid_window` — Caps hourly grid electricity import (kWh) during a specified window.
6. `no_op` — Safe fallback for unsupported, ambiguous, or blocked instructions.

## Known Limitations

* **Scenario Persistence:** Scenario history is stored locally in browser `localStorage` (device-local). The backend is stateless and does not persist user scenarios.
* **Authentication Issuance:** The backend validates `X-API-Key` and `Authorization: Bearer <JWT>` tokens when `GRIDWISE_AUTH_ENABLED=true`, but does not provide a user signup/login endpoint. For multi-user deployments, place an identity provider or server-side BFF in front of the API.
* **LLM Provider:** By default, the interpreter uses a deterministic rule-based parser with prompt-injection guardrails so the platform runs offline without external API keys. An optional OpenAI-compatible HTTP endpoint can be configured via `GRIDWISE_LLM_API_KEY`.
