from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from .database import get_db
from .models import Book
from .schemas import BookResponse

router = APIRouter(
    prefix="/books",
    tags=["Books"]
)


# GET all books
@router.get("/", response_model=list[BookResponse])
def get_books(db: Session = Depends(get_db)):
    books = db.query(Book).all()
    return books


# Search books by title
@router.get("/search", response_model=list[BookResponse])
def search_books(
    search: str = Query(...),
    db: Session = Depends(get_db)
):
    books = (
        db.query(Book)
        .filter(Book.title.ilike(f"%{search}%"))
        .all()
    )

    return books