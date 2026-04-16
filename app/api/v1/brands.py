import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_db, require_admin
from app.schemas import PaginatedResponse
from app.schemas.brand import BrandCreate, BrandRead, BrandUpdate
from app.services.catalog_service import BrandService

router = APIRouter(prefix="/brands", tags=["Brands"])


@router.get("", response_model=PaginatedResponse[BrandRead])
async def list_brands(
    page: int = 1,
    page_size: int = 20,
    db: AsyncSession = Depends(get_db),
):
    return await BrandService(db).list_brands(page=page, page_size=min(page_size, 100))


@router.get("/{brand_id}", response_model=BrandRead)
async def get_brand(brand_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    return await BrandService(db).get_brand(brand_id)


@router.post("", response_model=BrandRead, status_code=status.HTTP_201_CREATED)
async def create_brand(
    data: BrandCreate,
    db: AsyncSession = Depends(get_db),
    _admin=Depends(require_admin),
):
    return await BrandService(db).create_brand(data)


@router.patch("/{brand_id}", response_model=BrandRead)
async def update_brand(
    brand_id: uuid.UUID,
    data: BrandUpdate,
    db: AsyncSession = Depends(get_db),
    _admin=Depends(require_admin),
):
    return await BrandService(db).update_brand(brand_id, data)


@router.delete("/{brand_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_brand(
    brand_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _admin=Depends(require_admin),
):
    await BrandService(db).delete_brand(brand_id)