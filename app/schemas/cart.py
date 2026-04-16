import uuid
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field

from app.schemas.product import ProductDetailRead


class CartItemAdd(BaseModel):
    product_id: uuid.UUID
    quantity: int = Field(default=1, ge=1)


class CartItemUpdate(BaseModel):
    quantity: int = Field(ge=1)


class CartItemRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    product_id: uuid.UUID
    quantity: int
    unit_price: Decimal
    product: ProductDetailRead


class CartRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    items: list[CartItemRead]

    @property
    def total(self) -> Decimal:
        return sum(item.unit_price * item.quantity for item in self.items)
