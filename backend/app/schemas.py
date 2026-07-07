from pydantic import BaseModel
from datetime import datetime


class BookResponse(BaseModel):
    id: int
    title: str
    isbn: str
    availableCopies: int
    publicationYear: int
    description: str | None = None
    edition: str | None = None
    language: str | None = None
    totalCopies: int
    createdAt: datetime
    updatedAt: datetime

    class Config:
        from_attributes = True