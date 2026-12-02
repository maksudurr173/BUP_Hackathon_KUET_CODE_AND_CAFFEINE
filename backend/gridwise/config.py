from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="GRIDWISE_",
        env_file=".env",
        extra="ignore",
    )

    env: str = "development"
    auth_enabled: bool = False
    api_key: str = ""
    jwt_secret: str = ""
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    rate_limit_per_min: int = 60
    solver_timeout_sec: float = 10.0
    max_request_bytes: int = 100_000

    def cors_origin_list(self) -> list[str]:
        origins = [o.strip() for o in self.cors_origins.split(",") if o.strip()]
        if self.env.lower() == "production" and "*" in origins:
            raise RuntimeError("Wildcard CORS ('*') is forbidden in production.")
        return origins

    def validate_production_safety(self) -> None:
        if self.env.lower() == "production":
            if not self.auth_enabled:
                raise RuntimeError("GRIDWISE_AUTH_ENABLED must be true in production.")
            if len(self.jwt_secret) < 32 or "change-me" in self.jwt_secret:
                raise RuntimeError("GRIDWISE_JWT_SECRET must be a strong secret (>=32 chars) in production.")
            if not self.api_key or "change-me" in self.api_key:
                raise RuntimeError("GRIDWISE_API_KEY must be set securely in production.")
            self.cors_origin_list()


settings = Settings()
