import uuid
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field


class CustomRequestCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: str = Field(min_length=1)
    budget_min: Decimal | None = Field(default=None, gt=0, decimal_places=2)
    budget_max: Decimal | None = Field(default=None, gt=0, decimal_places=2)
    currency: str = Field(default="USD", max_length=3)
    attachments: list[str] | None = None


class CustomRequestStatusUpdate(BaseModel):
    status: str = Field(pattern="^(open|in_review|sourced|rejected|fulfilled)$")
    admin_notes: str | None = None


class CustomRequestRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    title: str
    description: str
    budget_min: Decimal | None
    budget_max: Decimal | None
    currency: str
    status: str
    attachments: list | None
    admin_notes: str | None
    created_at: datetime
    updated_at: datetime
