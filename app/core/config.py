from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    APP_NAME: str = "LuxBuy"
    APP_ENV: str = "development"
    DEBUG: bool = True

    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30

    DATABASE_URL: str

    ALLOWED_ORIGINS: List[str] = ["http://localhost:3000"]

    FIRST_ADMIN_EMAIL: str = "admin@luxbuy.com"
    FIRST_ADMIN_PASSWORD: str = "ChangeMe123!"


settings = Settings()
