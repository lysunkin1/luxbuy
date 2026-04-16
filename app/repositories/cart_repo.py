import uuid

from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.cart import Cart, CartItem
from app.models.product import Product
from app.repositories.base import BaseRepository


def _cart_options():
    return [
        selectinload(Cart.items)
        .selectinload(CartItem.product)
        .selectinload(Product.brand),
        selectinload(Cart.items)
        .selectinload(CartItem.product)
        .selectinload(Product.category),
    ]


class CartRepository(BaseRepository[Cart]):
    def __init__(self, db: AsyncSession):
        super().__init__(Cart, db)

    async def get_by_id_with_items(self, cart_id: uuid.UUID) -> Cart | None:
        result = await self.db.execute(
            select(Cart)
            .where(Cart.id == cart_id)
            .options(*_cart_options())
            .execution_options(populate_existing=True)
        )
        return result.scalar_one_or_none()

    async def get_by_user_id(self, user_id: uuid.UUID) -> Cart | None:
        result = await self.db.execute(
            select(Cart)
            .where(Cart.user_id == user_id)
            .options(*_cart_options())
            .execution_options(populate_existing=True)
        )
        return result.scalar_one_or_none()

    async def get_item_by_id(self, item_id: uuid.UUID) -> CartItem | None:
        result = await self.db.execute(
            select(CartItem).where(CartItem.id == item_id)
        )
        return result.scalar_one_or_none()

    async def get_item_by_cart_and_product(self, cart_id: uuid.UUID, product_id: uuid.UUID) -> CartItem | None:
        result = await self.db.execute(
            select(CartItem).where(CartItem.cart_id == cart_id, CartItem.product_id == product_id)
        )
        return result.scalar_one_or_none()

    async def clear_cart(self, cart: Cart) -> None:
        for item in cart.items:
            await self.db.delete(item)
        await self.db.flush()