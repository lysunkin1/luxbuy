import uuid
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.product import Product
from app.repositories.base import BaseRepository


class ProductRepository(BaseRepository[Product]):
    def __init__(self, db: AsyncSession):
        super().__init__(Product, db)

    async def get_by_slug(self, slug: str) -> Product | None:
        result = await self.db.execute(select(Product).where(Product.slug == slug))
        return result.scalar_one_or_none()

    async def get_by_id_with_relations(self, product_id: uuid.UUID) -> Product | None:
        result = await self.db.execute(
            select(Product)
            .where(Product.id == product_id, Product.is_active == True)  # noqa: E712
            .options(selectinload(Product.brand), selectinload(Product.category))
        )
        return result.scalar_one_or_none()

    async def get_filtered(
        self,
        brand_id: uuid.UUID | None = None,
        category_id: uuid.UUID | None = None,
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
        search: str | None = None,
        sort_by: str = "newest",
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Product], int]:
        query = select(Product).where(Product.is_active == True)  # noqa: E712

        if brand_id:
            query = query.where(Product.brand_id == brand_id)
        if category_id:
            query = query.where(Product.category_id == category_id)
        if min_price is not None:
            query = query.where(Product.price >= min_price)
        if max_price is not None:
            query = query.where(Product.price <= max_price)
        if search:
            query = query.where(Product.name.ilike(f"%{search}%"))

        count_result = await self.db.execute(select(func.count()).select_from(query.subquery()))
        total = count_result.scalar_one()

        if sort_by == "price_asc":
            query = query.order_by(Product.price.asc())
        elif sort_by == "price_desc":
            query = query.order_by(Product.price.desc())
        else:
            query = query.order_by(Product.created_at.desc())

        result = await self.db.execute(
            query.options(selectinload(Product.brand), selectinload(Product.category)).offset(skip).limit(limit)
        )
        return list(result.scalars().all()), total
