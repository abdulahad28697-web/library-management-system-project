from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.sql import func
from .database import Base


class Book(Base):
    __tablename__ = "Book"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    isbn = Column(String, unique=True)
    availableCopies = Column(Integer)
    publicationYear = Column(Integer)
    description = Column(String, nullable=True)
    edition = Column(String, nullable=True)
    language = Column(String, nullable=True)
    totalCopies = Column(Integer)
    createdAt = Column(DateTime)
    updatedAt = Column(DateTime)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, nullable=False, default="MEMBER")
    address = Column(String, nullable=True)
    isActive = Column(Boolean, nullable=False, default=True)
    phone = Column(String, nullable=True)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, server_default=func.now(), onupdate=func.now())