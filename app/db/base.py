from app.db.base_class import Base  # noqa: F401

# Import all models here so Alembic can detect them
from app.models.user import User, RefreshToken  # noqa: F401
from app.models.brand import Brand  # noqa: F401
from app.models.category import Category  # noqa: F401
from app.models.product import Product  # noqa: F401
from app.models.cart import Cart, CartItem  # noqa: F401
from app.models.order import Order, OrderItem  # noqa: F401
from app.models.custom_request import CustomRequest  # noqa: F401
