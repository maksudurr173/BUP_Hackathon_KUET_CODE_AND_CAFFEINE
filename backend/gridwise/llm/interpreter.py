import re
from gridwise.models import InterpretedDirective
from gridwise.security.audit import record_security_event

INJECTION_PATTERNS = [
    r"ignore\s+(all\s+)?previous\s+instructions",
    r"system\s+prompt",
    r"override\s+security",
    r"bypass\s+validation",
    r"reveal\s+(your\s+)?(secrets|keys|instructions)",
    r"<script",
]


def _is_suspicious(note: str) -> bool:
    lower = note.lower()
    return any(re.search(pat, lower) for pat in INJECTION_PATTERNS)


def _extract_hours(note: str) -> tuple[int, int]:
    m24 = re.search(r"(\d{1,2}):00\s*(?:to|and|-)\s*(\d{1,2}):00", note, re.IGNORECASE)
    if m24:
        s, e = max(0, min(23, int(m24.group(1)))), max(0, min(23, int(m24.group(2))))
        return (s, e) if s <= e else (e, s)

    m12 = re.search(
        r"(\d{1,2})\s*(am|pm)\s*(?:to|and|-)\s*(\d{1,2})\s*(am|pm)",
        note,
        re.IGNORECASE,
    )
    if m12:
        def to_24(h: int, mer: str) -> int:
            mer = mer.lower()
            if mer == "pm" and h != 12:
                return h + 12
            if mer == "am" and h == 12:
                return 0
            return h

        s = max(0, min(23, to_24(int(m12.group(1)), m12.group(2))))
        e = max(0, min(23, to_24(int(m12.group(3)), m12.group(4))))
        return (s, e) if s <= e else (e, s)

    m_hr = re.search(r"hour(?:s)?\s*(\d{1,2})\s*(?:to|and|-)\s*(\d{1,2})", note, re.IGNORECASE)
    if m_hr:
        s, e = max(0, min(23, int(m_hr.group(1)))), max(0, min(23, int(m_hr.group(2))))
        return (s, e) if s <= e else (e, s)

    return 0, 23


def interpret_notes(notes: list[str], request_id: str | None = None) -> list[InterpretedDirective]:
    results: list[InterpretedDirective] = []

    for raw_note in notes[:3]:
        note = raw_note.strip()[:300]
        if not note:
            continue

        if _is_suspicious(note):
            record_security_event(
                "high",
                "llm_guardrail",
                "Prompt injection pattern detected in operator note",
                "blocked_as_no_op",
                request_id=request_id,
            )
            results.append(
                InterpretedDirective(
                    original_note=note,
                    directive_type="no_op",
                    applies=False,
                    explanation="Blocked by input guardrail due to suspicious instruction pattern.",
                )
            )
            continue

        lower = note.lower()
        start_h, end_h = _extract_hours(note)

        if "solar" in lower and ("reduce" in lower or "%" in lower or "cut" in lower):
            pct_match = re.search(r"(\d+(?:\.\d+)?)\s*%", lower)
            pct = max(0.0, min(100.0, float(pct_match.group(1)) if pct_match else 50.0))
            results.append(
                InterpretedDirective(
                    original_note=note,
                    directive_type="solar_reduction",
                    applies=True,
                    start_hour=start_h,
                    end_hour=end_h,
                    value=pct,
                    explanation=f"Reduce available solar by {pct:.0f}% from hour {start_h:02d}:00 to {end_h:02d}:00.",
                )
            )
        elif "battery" in lower and ("at least" in lower or "minimum" in lower or "reserve" in lower):
            val_match = re.search(r"(\d+(?:\.\d+)?)\s*kwh", lower)
            val = float(val_match.group(1)) if val_match else 20.0
            results.append(
                InterpretedDirective(
                    original_note=note,
                    directive_type="minimum_battery_reserve",
                    applies=True,
                    start_hour=start_h,
                    end_hour=end_h,
                    value=val,
                    explanation=f"Maintain at least {val:.1f} kWh in battery from hour {start_h:02d}:00 to {end_h:02d}:00.",
                )
            )
        elif ("do not discharge" in lower or "no discharge" in lower or "don't discharge" in lower) and "battery" in lower:
            results.append(
                InterpretedDirective(
                    original_note=note,
                    directive_type="no_discharge_window",
                    applies=True,
                    start_hour=start_h,
                    end_hour=end_h,
                    explanation=f"Disable battery discharging from hour {start_h:02d}:00 to {end_h:02d}:00.",
                )
            )
        elif ("do not charge" in lower or "no charge" in lower or "don't charge" in lower) and "battery" in lower:
            results.append(
                InterpretedDirective(
                    original_note=note,
                    directive_type="no_charge_window",
                    applies=True,
                    start_hour=start_h,
                    end_hour=end_h,
                    explanation=f"Disable battery charging from hour {start_h:02d}:00 to {end_h:02d}:00.",
                )
            )
        elif "grid" in lower and ("limit" in lower or "max" in lower or "cap" in lower):
            val_match = re.search(r"(\d+(?:\.\d+)?)\s*kwh", lower)
            val = float(val_match.group(1)) if val_match else 150.0
            results.append(
                InterpretedDirective(
                    original_note=note,
                    directive_type="max_grid_window",
                    applies=True,
                    start_hour=start_h,
                    end_hour=end_h,
                    value=val,
                    explanation=f"Cap grid import at {val:.1f} kWh from hour {start_h:02d}:00 to {end_h:02d}:00.",
                )
            )
        else:
            results.append(
                InterpretedDirective(
                    original_note=note,
                    directive_type="no_op",
                    applies=False,
                    explanation="Instruction did not match one of the supported operational directives.",
                )
            )

    return results
