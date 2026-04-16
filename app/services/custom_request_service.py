import uuid

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.custom_request import CustomRequest
from app.repositories.custom_request_repo import CustomRequestRepository
from app.schemas import PaginatedResponse
from app.schemas.custom_request import CustomRequestCreate, CustomRequestRead, CustomRequestStatusUpdate


class CustomRequestService:
    def __init__(self, db: AsyncSession):
        self.repo = CustomRequestRepository(db)
        self.db = db

    async def create_request(self, user_id: uuid.UUID, data: CustomRequestCreate) -> CustomRequestRead:
        req = CustomRequest(user_id=user_id, **data.model_dump())
        await self.repo.create(req)
        return CustomRequestRead.model_validate(req)

    async def list_user_requests(
        self, user_id: uuid.UUID, page: int, page_size: int
    ) -> PaginatedResponse[CustomRequestRead]:
        skip = (page - 1) * page_size
        requests, total = await self.repo.get_user_requests(user_id, skip=skip, limit=page_size)
        pages = (total + page_size - 1) // page_size
        return PaginatedResponse(
            items=[CustomRequestRead.model_validate(r) for r in requests],
            total=total, page=page, page_size=page_size, pages=pages,
        )

    async def get_user_request(self, user_id: uuid.UUID, request_id: uuid.UUID) -> CustomRequestRead:
        req = await self.repo.get_by_id(request_id)
        if not req or req.user_id != user_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")
        return CustomRequestRead.model_validate(req)

    async def delete_user_request(self, user_id: uuid.UUID, request_id: uuid.UUID) -> None:
        req = await self.repo.get_by_id(request_id)
        if not req or req.user_id != user_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")
        if req.status != "open":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Only open requests can be deleted"
            )
        await self.repo.delete(req)

    async def list_all_requests(
        self, page: int, page_size: int, req_status: str | None = None
    ) -> PaginatedResponse[CustomRequestRead]:
        skip = (page - 1) * page_size
        requests, total = await self.repo.get_all_requests(skip=skip, limit=page_size, status=req_status)
        pages = (total + page_size - 1) // page_size
        return PaginatedResponse(
            items=[CustomRequestRead.model_validate(r) for r in requests],
            total=total, page=page, page_size=page_size, pages=pages,
        )

    async def get_any_request(self, request_id: uuid.UUID) -> CustomRequestRead:
        req = await self.repo.get_by_id(request_id)
        if not req:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")
        return CustomRequestRead.model_validate(req)

    async def update_request_status(
        self, request_id: uuid.UUID, data: CustomRequestStatusUpdate
    ) -> CustomRequestRead:
        req = await self.repo.get_by_id(request_id)
        if not req:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")
        req.status = data.status
        if data.admin_notes is not None:
            req.admin_notes = data.admin_notes
        await self.db.flush()
        await self.db.refresh(req)
        return CustomRequestRead.model_validate(req)
