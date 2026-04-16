import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.category import Category
from app.repositories.base import BaseRepository


class CategoryRepository(BaseRepository[Category]):
    def __init__(self, db: AsyncSession):
        super().__init__(Category, db)

    async def get_by_slug(self, slug: str) -> Category | None:
        result = await self.db.execute(select(Category).where(Category.slug == slug))
        return result.scalar_one_or_none()

    async def get_by_name(self, name: str) -> Category | None:
        result = await self.db.execute(select(Category).where(Category.name == name))
        return result.scalar_one_or_none()

    async def get_root_categories_with_children(self) -> list[Category]:
        result = await self.db.execute(
            select(Category)
            .where(Category.parent_id == None, Category.is_active == True)  # noqa: E711, E712
            .options(selectinload(Category.children))
        )
        return list(result.scalars().all())

    async def get_by_id_with_children(self, category_id: uuid.UUID) -> Category | None:
        result = await self.db.execute(
            select(Category)
            .where(Category.id == category_id)
            .options(selectinload(Category.children))
        )
        return result.scalar_one_or_none()
