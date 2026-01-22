from fastapi import Depends, HTTPException, status, Request
from typing import Optional
from .store import users_by_token, users_by_email, DEFAULT_USER_EMAIL, DEFAULT_USER_PASSWORD, DEFAULT_TOKEN
from .schemas import LoginRequest, LoginResponse

# NOTE:
# This supports both "Bearer" and "Token" prefixes to stay flexible.
# In production, this would likely be replaced with FastAPI's OAuth2PasswordBearer
# or JWT-based auth.
async def get_token(request: Request) -> Optional[str]:
    """Extract token from Authorization header (supports both Token and Bearer prefixes)"""
    authorization = request.headers.get("Authorization")
    if authorization:
        parts = authorization.split()
        if len(parts) == 2 and parts[0] in ("Bearer", "Token"):
            return parts[1]
    return None

# Central authentication dependency:
# - extracts token
# - validates credentials
# - injects the authenticated user into route handlers
#
# This keeps auth concerns out of business logic.
async def get_current_user(request: Request) -> dict:
    """Validate token and return user dict."""
    token = await get_token(request)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token"
        )
    user = users_by_token.get(token)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )
    return user

def login(request: LoginRequest) -> LoginResponse:
    """
    Simple in-memory login: accept default credentials or any non-empty credentials.
    Returns a dummy token for authentication.
    """
    # Accept default credentials or any non-empty email/password
    # This is intentionally permissive for the exercise
    if not request.email or not request.password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )
    
    # Check if it's the default user
    if request.email == DEFAULT_USER_EMAIL and request.password == DEFAULT_USER_PASSWORD:
        user = users_by_email.get(DEFAULT_USER_EMAIL)
        if user:
            return LoginResponse(token=user["token"], user_id=user["id"], email=user["email"])
    
    # NOTE:
    # For simplicity, accept any non-empty credentials and return default token
    # In a real system, this would validate against stored users    
    return LoginResponse(token=DEFAULT_TOKEN, user_id=1, email=request.email)
