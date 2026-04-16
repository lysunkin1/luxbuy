import uuid
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.brand import Brand
from app.models.category import Category
from app.models.product import Product
from app.repositories.brand_repo import BrandRepository
from app.repositories.category_repo import CategoryRepository
from app.repositories.product_repo import ProductRepository
from app.schemas import PaginatedResponse
from app.schemas.brand import BrandCreate, BrandRead, BrandUpdate
from app.schemas.category import CategoryCreate, CategoryRead, CategoryUpdate
from app.schemas.product import ProductCreate, ProductDetailRead, ProductRead, ProductUpdate


class BrandService:
    def __init__(self, db: AsyncSession):
        self.repo = BrandRepository(db)
        self.db = db

    async def list_brands(self, page: int, page_size: int) -> PaginatedResponse[BrandRead]:
        skip = (page - 1) * page_size
        brands, total = await self.repo.get_all_active(skip=skip, limit=page_size)
        pages = (total + page_size - 1) // page_size
        return PaginatedResponse(
            items=[BrandRead.model_validate(b) for b in brands],
            total=total, page=page, page_size=page_size, pages=pages,
        )

    async def get_brand(self, brand_id: uuid.UUID) -> BrandRead:
        brand = await self.repo.get_by_id(brand_id)
        if not brand or not brand.is_active:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Brand not found")
        return BrandRead.model_validate(brand)

    async def create_brand(self, data: BrandCreate) -> BrandRead:
        if await self.repo.get_by_slug(data.slug):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Slug already in use")
        if await self.repo.get_by_name(data.name):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Brand name already exists")
        brand = Brand(**data.model_dump())
        await self.repo.create(brand)
        return BrandRead.model_validate(brand)

    async def update_brand(self, brand_id: uuid.UUID, data: BrandUpdate) -> BrandRead:
        brand = await self.repo.get_by_id(brand_id)
        if not brand:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Brand not found")
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(brand, field, value)
        await self.db.flush()
        await self.db.refresh(brand)
        return BrandRead.model_validate(brand)

    async def delete_brand(self, brand_id: uuid.UUID) -> None:
        brand = await self.repo.get_by_id(brand_id)
        if not brand:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Brand not found")
        brand.is_active = False
        await self.db.flush()


class CategoryService:
    def __init__(self, db: AsyncSession):
        self.repo = CategoryRepository(db)
        self.db = db

    async def list_categories(self) -> list[CategoryRead]:
        categories = await self.repo.get_root_categories_with_children()
        return [CategoryRead.model_validate(c) for c in categories]

    async def get_category(self, category_id: uuid.UUID) -> CategoryRead:
        category = await self.repo.get_by_id_with_children(category_id)
        if not category or not category.is_active:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
        return CategoryRead.model_validate(category)

    async def create_category(self, data: CategoryCreate) -> CategoryRead:
        if await self.repo.get_by_slug(data.slug):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Slug already in use")
        if await self.repo.get_by_name(data.name):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category name already exists")
        category = Category(**data.model_dump())
        await self.repo.create(category)
        return CategoryRead.model_validate(category)

    async def update_category(self, category_id: uuid.UUID, data: CategoryUpdate) -> CategoryRead:
        category = await self.repo.get_by_id(category_id)
        if not category:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(category, field, value)
        await self.db.flush()
        await self.db.refresh(category)
        return CategoryRead.model_validate(category)

    async def delete_category(self, category_id: uuid.UUID) -> None:
        category = await self.repo.get_by_id(category_id)
        if not category:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
        category.is_active = False
        await self.db.flush()


class ProductService:
    def __init__(self, db: AsyncSession):
        self.repo = ProductRepository(db)
        self.db = db

    async def list_products(
        self,
        page: int,
        page_size: int,
        brand_id: uuid.UUID | None = None,
        category_id: uuid.UUID | None = None,
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
        search: str | None = None,
        sort_by: str = "newest",
    ) -> PaginatedResponse[ProductDetailRead]:
        skip = (page - 1) * page_size
        products, total = await self.repo.get_filtered(
            brand_id=brand_id, category_id=category_id,
            min_price=min_price, max_price=max_price,
            search=search, sort_by=sort_by,
            skip=skip, limit=page_size,
        )
        pages = (total + page_size - 1) // page_size
        return PaginatedResponse(
            items=[ProductDetailRead.model_validate(p) for p in products],
            total=total, page=page, page_size=page_size, pages=pages,
        )

    async def get_product(self, product_id: uuid.UUID) -> ProductDetailRead:
        product = await self.repo.get_by_id_with_relations(product_id)
        if not product:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
        return ProductDetailRead.model_validate(product)

    async def create_product(self, data: ProductCreate) -> ProductRead:
        if await self.repo.get_by_slug(data.slug):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Slug already in use")
        product = Product(**data.model_dump())
        await self.repo.create(product)
        return ProductRead.model_validate(product)

    async def update_product(self, product_id: uuid.UUID, data: ProductUpdate) -> ProductRead:
        product = await self.repo.get_by_id(product_id)
        if not product:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(product, field, value)
        await self.db.flush()
        await self.db.refresh(product)
        return ProductRead.model_validate(product)

    async def delete_product(self, product_id: uuid.UUID) -> None:
        product = await self.repo.get_by_id(product_id)
        if not product:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
        product.is_active = False
        await self.db.flush()
