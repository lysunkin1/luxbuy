import uuid
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field

from app.schemas.brand import BrandRead
from app.schemas.category import CategoryFlat


class ProductCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    slug: str = Field(min_length=1, max_length=255, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    description: str | None = None
    price: Decimal = Field(gt=0, decimal_places=2)
    currency: str = Field(default="USD", max_length=3)
    stock: int = Field(default=0, ge=0)
    sku: str | None = Field(default=None, max_length=100)
    brand_id: uuid.UUID
    category_id: uuid.UUID
    images: list[str] | None = None
    attributes: dict | None = None


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    slug: str | None = Field(default=None, min_length=1, max_length=255, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    description: str | None = None
    price: Decimal | None = Field(default=None, gt=0, decimal_places=2)
    currency: str | None = Field(default=None, max_length=3)
    stock: int | None = Field(default=None, ge=0)
    sku: str | None = Field(default=None, max_length=100)
    brand_id: uuid.UUID | None = None
    category_id: uuid.UUID | None = None
    is_active: bool | None = None
    images: list[str] | None = None
    attributes: dict | None = None


class ProductRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    slug: str
    description: str | None
    price: Decimal
    currency: str
    stock: int
    sku: str | None
    brand_id: uuid.UUID
    category_id: uuid.UUID
    is_active: bool
    images: list | None
    attributes: dict | None
    created_at: datetime
    updated_at: datetime


class ProductDetailRead(ProductRead):
    brand: BrandRead
    category: CategoryFlat
