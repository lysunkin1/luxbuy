import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db, require_admin
from app.models.user import User
from app.schemas import PaginatedResponse
from app.schemas.custom_request import CustomRequestCreate, CustomRequestRead, CustomRequestStatusUpdate
from app.services.custom_request_service import CustomRequestService

router = APIRouter(tags=["Custom Requests"])


@router.get("/requests", response_model=PaginatedResponse[CustomRequestRead])
async def list_my_requests(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await CustomRequestService(db).list_user_requests(current_user.id, page=page, page_size=page_size)


@router.post("/requests", response_model=CustomRequestRead, status_code=status.HTTP_201_CREATED)
async def create_request(
    data: CustomRequestCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await CustomRequestService(db).create_request(current_user.id, data)


@router.get("/requests/{request_id}", response_model=CustomRequestRead)
async def get_my_request(
    request_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await CustomRequestService(db).get_user_request(current_user.id, request_id)


@router.delete("/requests/{request_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_my_request(
    request_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await CustomRequestService(db).delete_user_request(current_user.id, request_id)


@router.get("/admin/requests", response_model=PaginatedResponse[CustomRequestRead])
async def list_all_requests(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    req_status: str | None = Query(default=None),
    db: AsyncSession = Depends(get_db),
    _admin=Depends(require_admin),
):
    return await CustomRequestService(db).list_all_requests(page=page, page_size=page_size, req_status=req_status)


@router.get("/admin/requests/{request_id}", response_model=CustomRequestRead)
async def get_any_request(
    request_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _admin=Depends(require_admin),
):
    return await CustomRequestService(db).get_any_request(request_id)


@router.patch("/admin/requests/{request_id}/status", response_model=CustomRequestRead)
async def update_request_status(
    request_id: uuid.UUID,
    data: CustomRequestStatusUpdate,
    db: AsyncSession = Depends(get_db),
    _admin=Depends(require_admin),
):
    return await CustomRequestService(db).update_request_status(request_id, data)