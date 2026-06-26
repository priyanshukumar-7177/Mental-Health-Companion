"""Application configuration via Pydantic Settings."""

from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Environment-driven configuration for the AI microservice."""

    HUGGINGFACEHUB_API_TOKEN: str = ""
    CORS_ORIGINS: str = "http://localhost:5000,http://localhost:5173"
    SUMMARIZATION_THRESHOLD: int = 8
    MAX_NEW_TOKENS: int = 512
    LLM_TEMPERATURE: float = 0.7

    @property
    def cors_origin_list(self) -> list[str]:
        """Parse comma-separated CORS origins into a list."""
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache
def get_settings() -> Settings:
    """Cached settings singleton."""
    return Settings()
