from fastapi import APIRouter

from app.api.v1 import auth, brands, cart, categories, custom_requests, orders, products, users

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(brands.router)
api_router.include_router(categories.router)
api_router.include_router(products.router)
api_router.include_router(cart.router)
api_router.include_router(orders.router)
api_router.include_router(custom_requests.router)
