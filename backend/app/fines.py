from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from .database import get_db
from .dependencies import get_current_librarian, get_current_user
from .models import Fine, User, Book
from .schemas import FineCreate, FineResponse

router = APIRouter(
    prefix="/fines",
    tags=["Fine Management"],
)

# ──────────────────────────────────────────────
# GET /fines/  — Get fines (Librarian gets all, Member gets own)
# ──────────────────────────────────────────────
@router.get(
    "/",
    response_model=list[FineResponse],
    summary="Get fines list",
)
def get_fines(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve fines list. Members only see their own, librarians see all."""
    if current_user.role == "LIBRARIAN":
        fines = db.query(Fine).all()
    else:
        fines = db.query(Fine).filter(Fine.user_id == current_user.id).all()

    # Expose related titles and usernames for display
    for f in fines:
        f.book_title = f.book.title if f.book else "Unknown Book"
        f.user_username = f.user.username if f.user else "Unknown User"

    return fines

# ──────────────────────────────────────────────
# POST /fines/  — Create a manual fine (Librarian only)
# ──────────────────────────────────────────────
@router.post(
    "/",
    response_model=FineResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new fine record",
)
def create_fine(
    fine_data: FineCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_librarian),
):
    """Create a library fine. Only accessible to Librarians."""
    user = db.query(User).filter(User.id == fine_data.user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    book = db.query(Book).filter(Book.id == fine_data.book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found",
        )

    new_fine = Fine(
        user_id=fine_data.user_id,
        book_id=fine_data.book_id,
        amount=fine_data.amount,
        reason=fine_data.reason,
        status="UNPAID",
    )
    db.add(new_fine)
    db.commit()
    db.refresh(new_fine)

    new_fine.book_title = book.title
    new_fine.user_username = user.username

    return new_fine

# ──────────────────────────────────────────────
# PUT /fines/{fine_id}/pay  — Mark fine as paid (Self or Librarian)
# ──────────────────────────────────────────────
@router.put(
    "/{fine_id}/pay",
    response_model=FineResponse,
    summary="Mark fine as paid",
)
def pay_fine(
    fine_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update fine record status to PAID."""
    fine = db.query(Fine).filter(Fine.id == fine_id).first()
    if not fine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Fine record not found",
        )

    if current_user.role != "LIBRARIAN" and current_user.id != fine.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to pay this fine",
        )

    fine.status = "PAID"
    fine.updatedAt = datetime.now(timezone.utc)
    db.commit()
    db.refresh(fine)

    fine.book_title = fine.book.title if fine.book else "Unknown Book"
    fine.user_username = fine.user.username if fine.user else "Unknown User"

    return fine
