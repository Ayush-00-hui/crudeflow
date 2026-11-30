from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    port: int = 8000
    cors_origin: str = "http://localhost:5173"

    # Tick intervals (milliseconds)
    commodity_tick_ms: int = 3000
    vessel_tick_ms: int = 5000
    chokepoint_tick_ms: int = 10000
    alert_tick_ms: int = 18000
    heartbeat_ms: int = 30000

    @property
    def PORT(self) -> int:
        return self.port

    @property
    def CORS_ORIGIN(self) -> str:
        return self.cors_origin

    @property
    def COMMODITY_TICK_MS(self) -> int:
        return self.commodity_tick_ms

    @property
    def VESSEL_TICK_MS(self) -> int:
        return self.vessel_tick_ms

    @property
    def CHOKEPOINT_TICK_MS(self) -> int:
        return self.chokepoint_tick_ms

    @property
    def ALERT_TICK_MS(self) -> int:
        return self.alert_tick_ms

    @property
    def HEARTBEAT_MS(self) -> int:
        return self.heartbeat_ms


settings = Settings()
