import uuid

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.order import Order, OrderItem
from app.repositories.cart_repo import CartRepository
from app.repositories.order_repo import OrderRepository
from app.repositories.product_repo import ProductRepository
from app.schemas import PaginatedResponse
from app.schemas.order import OrderCreate, OrderRead, OrderStatusUpdate


class OrderService:
    def __init__(self, db: AsyncSession):
        self.repo = OrderRepository(db)
        self.cart_repo = CartRepository(db)
        self.product_repo = ProductRepository(db)
        self.db = db

    async def place_order(self, user_id: uuid.UUID, data: OrderCreate) -> OrderRead:
        cart = await self.cart_repo.get_by_user_id(user_id)
        if not cart or not cart.items:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cart is empty")

        total_amount = 0
        order_items = []

        for cart_item in cart.items:
            product = await self.product_repo.get_by_id(cart_item.product_id)
            if not product or not product.is_active:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Product '{cart_item.product_id}' is no longer available",
                )
            if product.stock < cart_item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for '{product.name}'",
                )
            product.stock -= cart_item.quantity
            total_amount += float(cart_item.unit_price) * cart_item.quantity
            order_items.append(
                OrderItem(
                    product_id=product.id,
                    quantity=cart_item.quantity,
                    unit_price=cart_item.unit_price,
                    product_snapshot={
                        "name": product.name,
                        "sku": product.sku,
                        "brand_id": str(product.brand_id),
                        "price": str(product.price),
                        "currency": product.currency,
                    },
                )
            )

        order = Order(
            user_id=user_id,
            total_amount=round(total_amount, 2),
            currency=cart.items[0].product.currency if cart.items else "USD",
            shipping_address=data.shipping_address.model_dump(),
            notes=data.notes,
        )
        self.db.add(order)
        await self.db.flush()

        for item in order_items:
            item.order_id = order.id
            self.db.add(item)

        await self.cart_repo.clear_cart(cart)
        await self.db.flush()
        await self.db.refresh(order)

        order = await self.repo.get_by_id_with_items(order.id)
        return OrderRead.model_validate(order)

    async def list_user_orders(self, user_id: uuid.UUID, page: int, page_size: int) -> PaginatedResponse[OrderRead]:
        skip = (page - 1) * page_size
        orders, total = await self.repo.get_user_orders(user_id, skip=skip, limit=page_size)
        pages = (total + page_size - 1) // page_size
        return PaginatedResponse(
            items=[OrderRead.model_validate(o) for o in orders],
            total=total, page=page, page_size=page_size, pages=pages,
        )

    async def get_user_order(self, user_id: uuid.UUID, order_id: uuid.UUID) -> OrderRead:
        order = await self.repo.get_by_id_with_items(order_id)
        if not order or order.user_id != user_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
        return OrderRead.model_validate(order)

    async def cancel_order(self, user_id: uuid.UUID, order_id: uuid.UUID) -> OrderRead:
        order = await self.repo.get_by_id_with_items(order_id)
        if not order or order.user_id != user_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
        if order.status != "pending":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Only pending orders can be cancelled"
            )
        order.status = "cancelled"
        for item in order.items:
            product = await self.product_repo.get_by_id(item.product_id)
            if product:
                product.stock += item.quantity
        await self.db.flush()
        return OrderRead.model_validate(order)

    async def list_all_orders(
        self, page: int, page_size: int, status: str | None = None
    ) -> PaginatedResponse[OrderRead]:
        skip = (page - 1) * page_size
        orders, total = await self.repo.get_all_orders(skip=skip, limit=page_size, status=status)
        pages = (total + page_size - 1) // page_size
        return PaginatedResponse(
            items=[OrderRead.model_validate(o) for o in orders],
            total=total, page=page, page_size=page_size, pages=pages,
        )

    async def get_any_order(self, order_id: uuid.UUID) -> OrderRead:
        order = await self.repo.get_by_id_with_items(order_id)
        if not order:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
        return OrderRead.model_validate(order)

    async def update_order_status(self, order_id: uuid.UUID, data: OrderStatusUpdate) -> OrderRead:
        order = await self.repo.get_by_id_with_items(order_id)
        if not order:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
        order.status = data.status
        await self.db.flush()
        return OrderRead.model_validate(order)
