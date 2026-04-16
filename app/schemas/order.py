import uuid
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field


class ShippingAddress(BaseModel):
    street: str
    city: str
    country: str
    zip_code: str


class OrderCreate(BaseModel):
    shipping_address: ShippingAddress
    notes: str | None = None


class OrderStatusUpdate(BaseModel):
    status: str = Field(pattern="^(pending|confirmed|paid|shipped|delivered|cancelled)$")


class OrderItemRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    product_id: uuid.UUID | None
    quantity: int
    unit_price: Decimal
    product_snapshot: dict


class OrderRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    status: str
    total_amount: Decimal
    currency: str
    shipping_address: dict
    notes: str | None
    placed_at: datetime
    updated_at: datetime
    items: list[OrderItemRead]
