from datetime import datetime, timezone
import time

from fastapi import APIRouter, Depends, HTTPException, Query, status, BackgroundTasks
from sqlalchemy.orm import Session

from .database import get_db
from .dependencies import get_current_librarian, get_current_user
from .models import Book, User
from .schemas import BookCreate, BookResponse, BookUpdate

router = APIRouter(
    prefix="/books",
    tags=["Books"],
)

# <-- Added for Day 7
def send_book_notification(title: str):
    time.sleep(5)  # Simulate a long-running task
    print("=" * 50)
    print("Background Task Running...")
    print(f"Notification: Book '{title}' was added successfully.")
    print("=" * 50)
# ──────────────────────────────────────────────
# GET /books/  — List all books (authenticated)
# ──────────────────────────────────────────────
@router.get(
    "/",
    response_model=list[BookResponse],
    summary="Get all books",
)
def get_books(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve a list of all books. Requires authentication."""
    books = db.query(Book).all()
    return books


# ──────────────────────────────────────────────
# GET /books/search  — Search books by title (authenticated)
# ──────────────────────────────────────────────
@router.get(
    "/search",
    response_model=list[BookResponse],
    summary="Search books by title",
)
def search_books(
    search: str = Query(..., min_length=1, description="Search term for book title"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Search for books whose title contains the search term. Requires authentication."""
    books = (
        db.query(Book)
        .filter(Book.title.ilike(f"%{search}%"))
        .all()
    )
    return books


# ──────────────────────────────────────────────
# GET /books/{book_id}  — Get a single book (authenticated)
# ──────────────────────────────────────────────
@router.get(
    "/{book_id}",
    response_model=BookResponse,
    summary="Get a book by ID",
)
def get_book(
    book_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve a single book by its ID. Returns 404 if not found. Requires authentication."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Book with id {book_id} not found",
        )
    return book


# ──────────────────────────────────────────────
# POST /books/  — Create a book (LIBRARIAN only)
# ──────────────────────────────────────────────
@router.post(
    "/",
    response_model=BookResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new book",
)
def create_book(
    book_data: BookCreate,
    background_tasks: BackgroundTasks,  # <-- Added for Day 7
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_librarian),
):
    """Create a new book. Only accessible to users with the LIBRARIAN role."""

    # Check for duplicate ISBN
    existing = db.query(Book).filter(Book.isbn == book_data.isbn).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"A book with ISBN '{book_data.isbn}' already exists",
        )

    now = datetime.now(timezone.utc)

    new_book = Book(
        title=book_data.title,
        isbn=book_data.isbn,
        availableCopies=book_data.availableCopies,
        publicationYear=book_data.publicationYear,
        description=book_data.description,
        edition=book_data.edition,
        language=book_data.language,
        totalCopies=book_data.totalCopies,
        createdAt=now,
        updatedAt=now,
    )

    db.add(new_book)
    db.commit()
    db.refresh(new_book)

    # <-- Added for Day 7
    background_tasks.add_task(
        send_book_notification,
        new_book.title,
    )

    return new_book


# ──────────────────────────────────────────────
# PUT /books/{book_id}  — Update a book (LIBRARIAN only)
# ──────────────────────────────────────────────
@router.put(
    "/{book_id}",
    response_model=BookResponse,
    summary="Update a book",
)
def update_book(
    book_id: int,
    book_data: BookUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_librarian),
):
    """Update an existing book. Only accessible to users with the LIBRARIAN role."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Book with id {book_id} not found",
        )

    # Apply only the fields that were provided (not None)
    update_data = book_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(book, field, value)

    book.updatedAt = datetime.now(timezone.utc)
    db.commit()
    db.refresh(book)
    return book


# ──────────────────────────────────────────────
# DELETE /books/{book_id}  — Delete a book (LIBRARIAN only)
# ──────────────────────────────────────────────
@router.delete(
    "/{book_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete a book",
)
def delete_book(
    book_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_librarian),
):
    """Delete a book by its ID. Only accessible to users with the LIBRARIAN role."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Book with id {book_id} not found",
        )

    db.delete(book)
    db.commit()
    return {"detail": f"Book with id {book_id} deleted successfully"}