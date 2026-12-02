import hmac
from typing import Literal
import jwt
from fastapi import Header, HTTPException, status
from gridwise.config import settings
from gridwise.security.audit import record_security_event

Role = Literal["Admin", "Operator", "ReadOnly"]


def get_current_role(
    authorization: str | None = Header(default=None),
    x_api_key: str | None = Header(default=None),
) -> Role:
    if not settings.auth_enabled:
        return "Admin"

    if x_api_key and settings.api_key:
        if hmac.compare_digest(x_api_key, settings.api_key):
            return "Operator"
        record_security_event("warning", "auth", "Invalid API key presented", "rejected")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key.")

    if authorization and authorization.startswith("Bearer "):
        token = authorization.removeprefix("Bearer ").strip()
        try:
            payload = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
            role = payload.get("role", "ReadOnly")
            if role in ("Admin", "Operator", "ReadOnly"):
                return role
        except jwt.PyJWTError:
            record_security_event("warning", "auth", "Invalid or expired JWT", "rejected")
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token.")

    record_security_event("warning", "auth", "Missing credentials", "rejected")
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required.")
