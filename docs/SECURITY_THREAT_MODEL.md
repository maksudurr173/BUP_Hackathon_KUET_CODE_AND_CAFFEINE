# GridWise Security Threat Model (STRIDE Summary)

| Threat | Category | Impact | Control Implemented | Residual Risk |
|---|---|---|---|---|
| Prompt injection via operator notes | Tampering / EoP | High | Regex guardrail + strict 6-type allowlist + deterministic directive compiler; LLM never touches solver directly | Novel phrasing could map to unintended valid directive; mitigated by displaying interpreted directives to operator |
| Unauthorized access to `/security/events` or `/optimize-energy` | Spoofing / EoP | High | RBAC (`Admin`, `Operator`, `ReadOnly`), constant-time API key check (`hmac.compare_digest`), HS256 JWT verification, fail-closed production startup check | Requires external secret management and TLS termination in production |
| Oversized payload / DoS | Denial of Service | Medium | 100 KB request size limit middleware + sliding-window per-IP rate limiter + solver timeout | In-memory rate limiter resets on restart; use Redis/reverse proxy for multi-worker deployments |
| Invalid or manipulated solver output | Tampering | Critical | Independent 24-hour replay verifier (`verifier.py`) checks conservation, battery bounds, directives, and recomputes all totals | Tolerance `1e-2 kWh` for floating-point rounding |
| Cross-origin data exfiltration | Info Disclosure | Medium | Explicit CORS origin allowlist (no wildcards in production), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` | Must be paired with HTTPS/HSTS at reverse proxy |
| Malicious local files / USB execution | Malware | High | Backend executes zero shell commands, performs no auto-imports, and never reads arbitrary filesystem paths | Host OS endpoint protection (e.g., Windows Defender) remains essential |
