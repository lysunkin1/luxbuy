from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    hash_token,
    refresh_token_expires_at,
    verify_password,
)
from app.models.cart import Cart
from app.models.user import RefreshToken, User
from app.repositories.user_repo import UserRepository
from app.schemas.auth import LoginRequest, PasswordChangeRequest, RefreshRequest, RegisterRequest, TokenResponse
from app.schemas.user import UserRead, UserUpdate


class AuthService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repo = UserRepository(db)

    async def register(self, data: RegisterRequest) -> UserRead:
        existing = await self.repo.get_by_email(data.email)
        if existing:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

        user = User(
            email=data.email,
            hashed_password=hash_password(data.password),
            full_name=data.full_name,
            phone=data.phone,
        )
        self.db.add(user)
        await self.db.flush()

        cart = Cart(user_id=user.id)
        self.db.add(cart)
        await self.db.flush()
        await self.db.refresh(user)

        return UserRead.model_validate(user)

    async def login(self, data: LoginRequest) -> TokenResponse:
        user = await self.repo.get_by_email(data.email)
        if not user or not verify_password(data.password, user.hashed_password):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
        if not user.is_active:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is deactivated")

        return await self._issue_token_pair(user)

    async def refresh(self, data: RefreshRequest) -> TokenResponse:
        token_hash = hash_token(data.refresh_token)
        stored = await self.repo.get_active_refresh_token(token_hash)
        if not stored:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired refresh token")

        user = await self.repo.get_by_id(stored.user_id)
        if not user or not user.is_active:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or inactive")

        await self.repo.revoke_refresh_token(stored)
        return await self._issue_token_pair(user)

    async def logout(self, user: User) -> None:
        await self.repo.revoke_all_refresh_tokens(user.id)

    async def update_profile(self, user: User, data: UserUpdate) -> UserRead:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(user, field, value)
        await self.db.flush()
        await self.db.refresh(user)
        return UserRead.model_validate(user)

    async def change_password(self, user: User, data: PasswordChangeRequest) -> None:
        if not verify_password(data.current_password, user.hashed_password):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect")
        user.hashed_password = hash_password(data.new_password)
        await self.db.flush()

    async def _issue_token_pair(self, user: User) -> TokenResponse:
        access_token = create_access_token(user.id, user.role)
        raw_refresh = create_refresh_token()
        token = RefreshToken(
            user_id=user.id,
            token_hash=hash_token(raw_refresh),
            expires_at=refresh_token_expires_at(),
        )
        await self.repo.save_refresh_token(token)
        return TokenResponse(access_token=access_token, refresh_token=raw_refresh)
