import uuid

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.custom_request import CustomRequest
from app.repositories.base import BaseRepository


class CustomRequestRepository(BaseRepository[CustomRequest]):
    def __init__(self, db: AsyncSession):
        super().__init__(CustomRequest, db)

    async def get_user_requests(
        self, user_id: uuid.UUID, skip: int = 0, limit: int = 20
    ) -> tuple[list[CustomRequest], int]:
        count_result = await self.db.execute(
            select(func.count()).select_from(CustomRequest).where(CustomRequest.user_id == user_id)
        )
        total = count_result.scalar_one()
        result = await self.db.execute(
            select(CustomRequest)
            .where(CustomRequest.user_id == user_id)
            .order_by(CustomRequest.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all()), total

    async def get_all_requests(
        self, skip: int = 0, limit: int = 20, status: str | None = None
    ) -> tuple[list[CustomRequest], int]:
        query = select(CustomRequest)
        if status:
            query = query.where(CustomRequest.status == status)

        count_result = await self.db.execute(select(func.count()).select_from(query.subquery()))
        total = count_result.scalar_one()

        result = await self.db.execute(
            query.order_by(CustomRequest.created_at.desc()).offset(skip).limit(limit)
        )
        return list(result.scalars().all()), total
