from collections import defaultdict, deque
from datetime import datetime, timezone
import threading
import time
import uuid

_lock = threading.Lock()
_events: deque[dict] = deque(maxlen=500)
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)


def record_security_event(
    severity: str,
    component: str,
    reason: str,
    action: str,
    request_id: str | None = None,
) -> dict:
    event = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "severity": severity,
        "component": component,
        "reason": reason[:200],
        "action": action,
        "request_id": request_id or str(uuid.uuid4())[:8],
    }
    with _lock:
        _events.append(event)
    return event


def get_recent_events(limit: int = 100) -> list[dict]:
    with _lock:
        return list(_events)[-limit:][::-1]


def check_rate_limit(client_key: str, limit_per_min: int) -> bool:
    now = time.monotonic()
    window = 60.0
    with _lock:
        bucket = _rate_buckets[client_key]
        while bucket and (now - bucket[0]) > window:
            bucket.popleft()
        if len(bucket) >= limit_per_min:
            return False
        bucket.append(now)
        return True
