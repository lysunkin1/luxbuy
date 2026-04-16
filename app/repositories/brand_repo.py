from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.brand import Brand
from app.repositories.base import BaseRepository


class BrandRepository(BaseRepository[Brand]):
    def __init__(self, db: AsyncSession):
        super().__init__(Brand, db)

    async def get_by_slug(self, slug: str) -> Brand | None:
        result = await self.db.execute(select(Brand).where(Brand.slug == slug))
        return result.scalar_one_or_none()

    async def get_by_name(self, name: str) -> Brand | None:
        result = await self.db.execute(select(Brand).where(Brand.name == name))
        return result.scalar_one_or_none()

    async def get_all_active(self, skip: int = 0, limit: int = 20) -> tuple[list[Brand], int]:
        count_result = await self.db.execute(
            select(func.count()).select_from(Brand).where(Brand.is_active == True)  # noqa: E712
        )
        total = count_result.scalar_one()
        result = await self.db.execute(
            select(Brand).where(Brand.is_active == True).offset(skip).limit(limit)  # noqa: E712
        )
        return list(result.scalars().all()), total
