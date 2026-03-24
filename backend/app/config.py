from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://drunkmate:drunkmate_dev@localhost:5432/drunkmate"
    redis_url: str = "redis://localhost:6379/0"
    secret_key: str = "drunkmate-super-secret-change-in-prod"
    access_token_expire_minutes: int = 1440  # 24 hours
    proximity_radius_meters: float = 200.0
    proximity_similarity_threshold: float = 0.8
    proximity_cooldown_minutes: int = 30
    discovery_radius_meters: float = 5000.0
    heatmap_radius_meters: float = 5000.0

    model_config = {"env_prefix": "DRUNKMATE_"}


settings = Settings()
