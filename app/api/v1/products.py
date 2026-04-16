import uuid
from decimal import Decimal

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_db, require_admin
from app.schemas import PaginatedResponse
from app.schemas.product import ProductCreate, ProductDetailRead, ProductRead, ProductUpdate
from app.services.catalog_service import ProductService

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("", response_model=PaginatedResponse[ProductDetailRead])
async def list_products(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    brand_id: uuid.UUID | None = Query(default=None),
    category_id: uuid.UUID | None = Query(default=None),
    min_price: Decimal | None = Query(default=None),
    max_price: Decimal | None = Query(default=None),
    search: str | None = Query(default=None),
    sort_by: str = Query(default="newest", pattern="^(newest|price_asc|price_desc)$"),
    db: AsyncSession = Depends(get_db),
):
    return await ProductService(db).list_products(
        page=page, page_size=page_size,
        brand_id=brand_id, category_id=category_id,
        min_price=min_price, max_price=max_price,
        search=search, sort_by=sort_by,
    )


@router.get("/{product_id}", response_model=ProductDetailRead)
async def get_product(product_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    return await ProductService(db).get_product(product_id)


@router.post("", response_model=ProductRead, status_code=status.HTTP_201_CREATED)
async def create_product(
    data: ProductCreate,
    db: AsyncSession = Depends(get_db),
    _admin=Depends(require_admin),
):
    return await ProductService(db).create_product(data)


@router.patch("/{product_id}", response_model=ProductRead)
async def update_product(
    product_id: uuid.UUID,
    data: ProductUpdate,
    db: AsyncSession = Depends(get_db),
    _admin=Depends(require_admin),
):
    return await ProductService(db).update_product(product_id, data)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _admin=Depends(require_admin),
):
    await ProductService(db).delete_product(product_id)