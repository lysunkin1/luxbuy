import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db, require_admin
from app.models.user import User
from app.schemas import PaginatedResponse
from app.schemas.order import OrderCreate, OrderRead, OrderStatusUpdate
from app.services.order_service import OrderService

router = APIRouter(tags=["Orders"])


@router.get("/orders", response_model=PaginatedResponse[OrderRead])
async def list_my_orders(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await OrderService(db).list_user_orders(current_user.id, page=page, page_size=page_size)


@router.post("/orders", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
async def place_order(
    data: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await OrderService(db).place_order(current_user.id, data)


@router.get("/orders/{order_id}", response_model=OrderRead)
async def get_my_order(
    order_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await OrderService(db).get_user_order(current_user.id, order_id)


@router.post("/orders/{order_id}/cancel", response_model=OrderRead)
async def cancel_order(
    order_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await OrderService(db).cancel_order(current_user.id, order_id)


@router.get("/admin/orders", response_model=PaginatedResponse[OrderRead])
async def list_all_orders(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    order_status: str | None = Query(default=None),
    db: AsyncSession = Depends(get_db),
    _admin=Depends(require_admin),
):
    return await OrderService(db).list_all_orders(page=page, page_size=page_size, status=order_status)


@router.get("/admin/orders/{order_id}", response_model=OrderRead)
async def get_any_order(
    order_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _admin=Depends(require_admin),
):
    return await OrderService(db).get_any_order(order_id)


@router.patch("/admin/orders/{order_id}/status", response_model=OrderRead)
async def update_order_status(
    order_id: uuid.UUID,
    data: OrderStatusUpdate,
    db: AsyncSession = Depends(get_db),
    _admin=Depends(require_admin),
):
    return await OrderService(db).update_order_status(order_id, data)