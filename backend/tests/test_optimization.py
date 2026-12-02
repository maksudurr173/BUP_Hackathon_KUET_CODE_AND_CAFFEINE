from fastapi.testclient import TestClient
from gridwise.app.main import app

client = TestClient(app)


def _sample_payload(**overrides):
    base = {
        "scenario_id": "CAMPUS-01",
        "demand": [90.0] * 6 + [130.0] * 12 + [110.0] * 6,
        "solar": [0.0] * 6 + [20.0, 45.0, 70.0, 95.0, 110.0, 115.0, 110.0, 95.0, 70.0, 45.0, 20.0, 5.0] + [0.0] * 6,
        "tariff": [6.0] * 17 + [12.0] * 5 + [6.0] * 2,
        "battery": {
            "capacity_kwh": 200.0,
            "max_charge_kwh": 40.0,
            "max_discharge_kwh": 40.0,
            "initial_energy_kwh": 80.0,
            "min_energy_kwh": 20.0,
        },
        "operator_notes": [
            "Keep at least 60 kWh in the battery from 18:00 to 21:00.",
            "Reduce solar availability by 50% between 1 PM and 4 PM.",
        ],
    }
    base.update(overrides)
    return base


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def test_optimize_energy_verified_schedule():
    r = client.post("/optimize-energy", json=_sample_payload())
    assert r.status_code == 200
    data = r.json()
    assert len(data["hourly_plan"]) == 24
    assert abs(data["hourly_plan"][23]["battery_energy_after_kwh"] - 80.0) < 1e-2
    assert data["total_grid_kwh"] > 0
    assert data["total_cost_bdt"] > 0
    assert len(data["directive_interpretation"]) == 2
    assert all(d["applies"] for d in data["directive_interpretation"])


def test_no_charge_and_no_discharge_windows():
    payload = _sample_payload(
        operator_notes=[
            "Do not charge the battery between 9 AM and 11 AM.",
            "Do not discharge the battery between 6 PM and 8 PM.",
        ]
    )
    r = client.post("/optimize-energy", json=payload)
    assert r.status_code == 200
    plan = r.json()["hourly_plan"]
    for h in range(9, 12):
        assert plan[h]["battery_action"] != "charge"
    for h in range(18, 21):
        assert plan[h]["battery_action"] != "discharge"


def test_infeasible_reserve_returns_422():
    payload = _sample_payload(
        operator_notes=["Keep at least 250 kWh in the battery from 10:00 to 12:00."]
    )
    r = client.post("/optimize-energy", json=payload)
    assert r.status_code == 422
