from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .database import get_db
from .dependencies import get_current_user
from .models import Book, BorrowRecord, User, Fine
from .schemas import BorrowCreate, BorrowResponse

router = APIRouter(
    prefix="/borrow",
    tags=["Borrow Management"],
)


# Borrow a book
@router.post(
    "/",
    response_model=BorrowResponse,
    status_code=status.HTTP_201_CREATED,
)
def borrow_book(
    borrow: BorrowCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Ensure users can only borrow for themselves unless they are librarians
    if (
        current_user.role != "LIBRARIAN"
        and current_user.id != borrow.user_id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized",
        )

    book = db.query(Book).filter(Book.id == borrow.book_id).first()

    if not book:
        raise HTTPException(
            status_code=404,
            detail="Book not found",
        )

    if book.availableCopies <= 0:
        raise HTTPException(
            status_code=400,
            detail="No copies available",
        )

    record = BorrowRecord(
        user_id=borrow.user_id,
        book_id=borrow.book_id,
        borrowDate=datetime.now(timezone.utc),
        dueDate=datetime.now(timezone.utc) + timedelta(days=14),
        status="BORROWED",
    )

    book.availableCopies -= 1

    db.add(record)
    db.commit()
    db.refresh(record)

    return record


# Return a book
@router.put(
    "/return/{borrow_id}",
    response_model=BorrowResponse,
)
def return_book(
    borrow_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    record = (
        db.query(BorrowRecord)
        .filter(BorrowRecord.id == borrow_id)
        .first()
    )

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Borrow record not found",
        )

    if (
        current_user.role != "LIBRARIAN"
        and current_user.id != record.user_id
    ):
        raise HTTPException(
            status_code=403,
            detail="Not authorized",
        )

    if record.returnDate:
        raise HTTPException(
            status_code=400,
            detail="Book already returned",
        )

    record.returnDate = datetime.now(timezone.utc)
    record.status = "RETURNED"

    book = db.query(Book).filter(Book.id == record.book_id).first()

    if book:
        book.availableCopies += 1

    db.commit()
    db.refresh(record)

    return record


# View my borrow records
@router.get(
    "/records",
    response_model=list[BorrowResponse],
)
def get_my_records(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role == "LIBRARIAN":
        records = db.query(BorrowRecord).all()
    else:
        records = (
            db.query(BorrowRecord)
            .filter(BorrowRecord.user_id == current_user.id)
            .all()
        )

    # Populate titles and usernames for display
    for r in records:
        r.book_title = r.book.title if r.book else None
        r.user_username = r.user.username if r.user else None

    return records


# Dashboard summary
@router.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_books = db.query(Book).count()

    borrowed_books = (
        db.query(BorrowRecord)
        .filter(BorrowRecord.returnDate == None)
        .count()
    )

    available_books = db.query(Book).filter(Book.availableCopies > 0).count()

    total_users = db.query(User).count()

    # Advanced metrics
    active_loans = borrowed_books
    
    # Overdue Loans: active loans where dueDate is less than current time
    now = datetime.now(timezone.utc)
    overdue_loans = (
        db.query(BorrowRecord)
        .filter(BorrowRecord.returnDate == None)
        .filter(BorrowRecord.dueDate < now)
        .count()
    )

    # Fines stats
    total_fines = db.query(Fine).count()
    pending_fines = db.query(Fine).filter(Fine.status == "UNPAID").count()
    paid_fines = db.query(Fine).filter(Fine.status == "PAID").count()

    return {
        "totalBooks": total_books,
        "availableBooks": available_books,
        "borrowedBooks": borrowed_books,
        "totalUsers": total_users,
        "activeLoans": active_loans,
        "overdueLoans": overdue_loans,
        "totalFines": total_fines,
        "pendingFines": pending_fines,
        "paidFines": paid_fines,
    }