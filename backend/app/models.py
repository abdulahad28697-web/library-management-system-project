from sqlalchemy import Column, Integer, String, DateTime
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
    createdAt = Column(DateTime)
    updatedAt = Column(DateTime)