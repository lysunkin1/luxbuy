import uuid

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.cart import Cart, CartItem
from app.repositories.cart_repo import CartRepository
from app.repositories.product_repo import ProductRepository
from app.schemas.cart import CartItemAdd, CartItemRead, CartItemUpdate, CartRead


class CartService:
    def __init__(self, db: AsyncSession):
        self.repo = CartRepository(db)
        self.product_repo = ProductRepository(db)
        self.db = db

    async def _load_cart(self, cart_id: uuid.UUID) -> CartRead:
        cart = await self.repo.get_by_id_with_items(cart_id)
        return CartRead.model_validate(cart)

    async def _get_or_create_cart(self, user_id: uuid.UUID) -> Cart:
        cart = await self.repo.get_by_user_id(user_id)
        if not cart:
            cart = Cart(user_id=user_id)
            self.db.add(cart)
            await self.db.flush()
        return cart

    async def get_cart(self, user_id: uuid.UUID) -> CartRead:
        cart = await self._get_or_create_cart(user_id)
        return await self._load_cart(cart.id)

    async def add_item(self, user_id: uuid.UUID, data: CartItemAdd) -> CartRead:
        cart = await self._get_or_create_cart(user_id)
        cart_id = cart.id

        product = await self.product_repo.get_by_id(data.product_id)
        if not product or not product.is_active:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
        if product.stock < data.quantity:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient stock")

        existing = await self.repo.get_item_by_cart_and_product(cart_id, data.product_id)
        if existing:
            new_quantity = existing.quantity + data.quantity
            if product.stock < new_quantity:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient stock")
            existing.quantity = new_quantity
        else:
            item = CartItem(
                cart_id=cart_id,
                product_id=data.product_id,
                quantity=data.quantity,
                unit_price=product.price,
            )
            self.db.add(item)

        await self.db.flush()
        self.db.expire(cart)
        return await self._load_cart(cart_id)

    async def update_item(self, user_id: uuid.UUID, item_id: uuid.UUID, data: CartItemUpdate) -> CartRead:
        cart = await self.repo.get_by_user_id(user_id)
        if not cart:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart not found")
        cart_id = cart.id

        item = await self.repo.get_item_by_id(item_id)
        if not item or item.cart_id != cart_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")

        product = await self.product_repo.get_by_id(item.product_id)
        if product and product.stock < data.quantity:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient stock")

        item.quantity = data.quantity
        await self.db.flush()
        self.db.expire(cart)
        return await self._load_cart(cart_id)

    async def remove_item(self, user_id: uuid.UUID, item_id: uuid.UUID) -> CartRead:
        cart = await self.repo.get_by_user_id(user_id)
        if not cart:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart not found")
        cart_id = cart.id

        item = await self.repo.get_item_by_id(item_id)
        if not item or item.cart_id != cart_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")

        await self.repo.delete(item)
        self.db.expire(cart)
        return await self._load_cart(cart_id)

    async def clear_cart(self, user_id: uuid.UUID) -> None:
        cart = await self.repo.get_by_user_id(user_id)
        if not cart:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart not found")
        await self.repo.clear_cart(cart)
