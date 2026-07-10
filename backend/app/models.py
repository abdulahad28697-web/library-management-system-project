from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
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
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, server_default=func.now(), onupdate=func.now())

    borrow_records = relationship("BorrowRecord", back_populates="book")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, nullable=False, default="MEMBER")
    address = Column(String, nullable=True)
    isActive = Column(Boolean, default=True)
    phone = Column(String, nullable=True)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, server_default=func.now(), onupdate=func.now())

    borrow_records = relationship("BorrowRecord", back_populates="user")


class BorrowRecord(Base):
    __tablename__ = "borrow_records"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"))
    book_id = Column(Integer, ForeignKey("Book.id"))

    borrowDate = Column(DateTime, server_default=func.now())
    dueDate = Column(DateTime)
    returnDate = Column(DateTime, nullable=True)

    status = Column(String, default="BORROWED")

    user = relationship("User", back_populates="borrow_records")
    book = relationship("Book", back_populates="borrow_records")


class Fine(Base):
    __tablename__ = "fines"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    book_id = Column(Integer, ForeignKey("Book.id"))
    amount = Column(Integer)  # Amount (e.g. 5)
    reason = Column(String)
    status = Column(String, default="UNPAID")  # "UNPAID", "PAID"
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, server_default=func.now(), onupdate=func.now())

    user = relationship("User")
    book = relationship("Book")