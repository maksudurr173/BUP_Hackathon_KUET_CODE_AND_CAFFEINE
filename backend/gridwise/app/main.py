from datetime import datetime, timezone
import uuid
from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from gridwise.auth.security import Role, get_current_role
from gridwise.config import settings
from gridwise.directives.engine import compile_constraints
from gridwise.llm.interpreter import interpret_notes
from gridwise.models import OptimizeRequest, OptimizeResponse
from gridwise.optimization.solver import OptimizationError, solve_dispatch
from gridwise.security.audit import check_rate_limit, get_recent_events, record_security_event
from gridwise.validation.verifier import VerificationError, verify_and_summarize

settings.validate_production_safety()

app = FastAPI(title="GridWise Energy Optimization API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list(),
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization", "X-API-Key"],
)


@app.middleware("http")
async def security_middleware(request: Request, call_next):
    request_id = str(uuid.uuid4())[:8]
    request.state.request_id = request_id

    content_length = request.headers.get("content-length")
    if content_length and content_length.isdigit() and int(content_length) > settings.max_request_bytes:
        record_security_event("warning", "middleware", "Oversized request blocked", "413_rejected", request_id)
        return JSONResponse(status_code=413, content={"detail": "Request payload too large."})

    client_ip = request.client.host if request.client else "unknown"
    if not check_rate_limit(client_ip, settings.rate_limit_per_min):
        record_security_event("warning", "rate_limiter", f"Rate limit exceeded for {client_ip}", "429_throttled", request_id)
        return JSONResponse(status_code=429, content={"detail": "Rate limit exceeded. Try again shortly."})

    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/optimize-energy", response_model=OptimizeResponse)
def optimize_energy(
    req: OptimizeRequest,
    request: Request,
    role: Role = Depends(get_current_role),
):
    if role not in ("Admin", "Operator"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Operator or Admin role required.")

    request_id = getattr(request.state, "request_id", None)
    directives = interpret_notes(req.operator_notes, request_id=request_id)
    constraints = compile_constraints(req, directives)

    try:
        plan = solve_dispatch(req, constraints, timeout_sec=settings.solver_timeout_sec)
        total_grid, total_cost, peak_grid = verify_and_summarize(req, constraints, plan)
    except (OptimizationError, VerificationError) as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    active_count = sum(1 for d in directives if d.applies)
    summary = (
        f"Verified 24h schedule for {req.scenario_id}: {total_grid:.2f} kWh grid import, "
        f"{total_cost:.2f} BDT total cost, {peak_grid:.2f} kWh peak grid usage, "
        f"with {active_count} active directive(s)."
    )

    return OptimizeResponse(
        scenario_id=req.scenario_id,
        directive_interpretation=directives,
        hourly_plan=plan,
        total_grid_kwh=total_grid,
        total_cost_bdt=total_cost,
        peak_grid_kwh=peak_grid,
        plan_summary=summary,
    )


@app.get("/system/status")
def system_status(role: Role = Depends(get_current_role)):
    if role not in ("Admin", "Operator"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Operator or Admin role required.")
    return {
        "status": "operational",
        "llm_circuit_breaker": "closed",
        "safe_mode": False,
        "auth_enabled": settings.auth_enabled,
        "solver": "HiGHS (SciPy LP)",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/security/events")
def security_events(role: Role = Depends(get_current_role)):
    if role != "Admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin role required.")
    return {"events": get_recent_events(100)}
