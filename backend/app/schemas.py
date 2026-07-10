from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional
from enum import Enum


# -------------------------------------------------
# Role Enum
# -------------------------------------------------
class RoleEnum(str, Enum):
    LIBRARIAN = "LIBRARIAN"
    MEMBER = "MEMBER"


# -------------------------------------------------
# Book Schemas
# -------------------------------------------------
class BookCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=300)
    isbn: str = Field(..., min_length=1, max_length=20)
    availableCopies: int = Field(..., ge=0)
    publicationYear: int = Field(..., ge=1000, le=2100)
    description: Optional[str] = None
    edition: Optional[str] = None
    language: Optional[str] = None
    totalCopies: int = Field(..., ge=1)


class BookUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=300)
    isbn: Optional[str] = Field(None, min_length=1, max_length=20)
    availableCopies: Optional[int] = Field(None, ge=0)
    publicationYear: Optional[int] = Field(None, ge=1000, le=2100)
    description: Optional[str] = None
    edition: Optional[str] = None
    language: Optional[str] = None
    totalCopies: Optional[int] = Field(None, ge=1)


class BookResponse(BaseModel):
    id: int
    title: str
    isbn: str
    availableCopies: int
    publicationYear: int
    description: Optional[str] = None
    edition: Optional[str] = None
    language: Optional[str] = None
    totalCopies: int
    createdAt: datetime
    updatedAt: datetime

    class Config:
        from_attributes = True


# -------------------------------------------------
# User Schemas
# -------------------------------------------------
class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)
    role: RoleEnum = RoleEnum.MEMBER


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: str
    isActive: bool
    createdAt: datetime
    updatedAt: datetime

    class Config:
        from_attributes = True


class UserLogin(BaseModel):
    username: str
    password: str


# -------------------------------------------------
# Token Schemas
# -------------------------------------------------
class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None


# -------------------------------------------------
# Borrow Schemas
# -------------------------------------------------
class BorrowCreate(BaseModel):
    user_id: int
    book_id: int


class BorrowResponse(BaseModel):
    id: int
    user_id: int
    book_id: int
    borrowDate: datetime
    dueDate: datetime
    returnDate: Optional[datetime] = None
    status: str
    book_title: Optional[str] = None
    user_username: Optional[str] = None

    class Config:
        from_attributes = True


# -------------------------------------------------
# User Status Schemas
# -------------------------------------------------
class UserStatusUpdate(BaseModel):
    isActive: bool


# -------------------------------------------------
# Fine Schemas
# -------------------------------------------------
class FineCreate(BaseModel):
    user_id: int
    book_id: int
    amount: float
    reason: str


class FineResponse(BaseModel):
    id: int
    user_id: int
    book_id: int
    amount: float
    reason: str
    status: str
    createdAt: datetime
    updatedAt: datetime
    book_title: Optional[str] = None
    user_username: Optional[str] = None

    class Config:
        from_attributes = True