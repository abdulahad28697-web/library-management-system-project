from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from .database import get_db
from .models import User
from .schemas import UserCreate, UserResponse, UserLogin, Token, RoleEnum
from .security import get_password_hash, verify_password, create_access_token

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


# ──────────────────────────────────────────────
# GET /auth/librarian-exists  — Check if admin exists
# ──────────────────────────────────────────────
@router.get(
    "/librarian-exists",
    summary="Check if a librarian/admin account exists",
)
def check_librarian_exists(db: Session = Depends(get_db)):
    exists = db.query(User).filter(User.role == "LIBRARIAN").first() is not None
    return {"exists": exists}


# ──────────────────────────────────────────────
# POST /auth/register  — Create a new user
# ──────────────────────────────────────────────
@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """
    Register a new user account.
    - Checks for duplicate username and email.
    - Hashes the password with bcrypt.
    - Defaults role to MEMBER if not specified.
    """
    # Check if username already exists
    existing_user = db.query(User).filter(User.username == user_data.username).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered",
        )

    # Check if email already exists
    existing_email = db.query(User).filter(User.email == user_data.email).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    # Restrict librarian role registration to only allow one admin/librarian in the system
    if user_data.role == RoleEnum.LIBRARIAN:
        existing_librarian = db.query(User).filter(User.role == "LIBRARIAN").first()
        if existing_librarian:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="An admin/librarian account already exists. Only one admin is allowed.",
            )

    # Create new user
    new_user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=get_password_hash(user_data.password),
        role=user_data.role.value,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


# ──────────────────────────────────────────────
# POST /auth/login  — Authenticate and get JWT
# ──────────────────────────────────────────────
@router.post(
    "/login",
    response_model=Token,
    summary="Login and receive a JWT token",
)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    """
    Authenticate user credentials via OAuth2 password form
    (works with Swagger UI "Authorize" button).
    Returns a Bearer JWT access token on success.
    """
    user = db.query(User).filter(User.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(data={"sub": user.username, "role": user.role, "id": user.id})
    return {"access_token": access_token, "token_type": "bearer"}
