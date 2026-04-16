import uuid

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.user_repo import UserRepository
from app.schemas import PaginatedResponse
from app.schemas.user import UserAdminUpdate, UserRead


class UserService:
    def __init__(self, db: AsyncSession):
        self.repo = UserRepository(db)
        self.db = db

    async def list_users(self, page: int, page_size: int) -> PaginatedResponse[UserRead]:
        skip = (page - 1) * page_size
        users, total = await self.repo.get_all(skip=skip, limit=page_size)
        pages = (total + page_size - 1) // page_size
        return PaginatedResponse(
            items=[UserRead.model_validate(u) for u in users],
            total=total,
            page=page,
            page_size=page_size,
            pages=pages,
        )

    async def get_user(self, user_id: uuid.UUID) -> UserRead:
        user = await self.repo.get_by_id(user_id)
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        return UserRead.model_validate(user)

    async def update_user(self, user_id: uuid.UUID, data: UserAdminUpdate) -> UserRead:
        user = await self.repo.get_by_id(user_id)
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(user, field, value)
        await self.db.flush()
        await self.db.refresh(user)
        return UserRead.model_validate(user)

    async def deactivate_user(self, user_id: uuid.UUID) -> None:
        user = await self.repo.get_by_id(user_id)
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        user.is_active = False
        await self.db.flush()
