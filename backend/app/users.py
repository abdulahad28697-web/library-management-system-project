from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import Optional

from .database import get_db
from .dependencies import get_current_librarian, get_current_user
from .models import User
from .schemas import UserResponse, UserStatusUpdate

router = APIRouter(
    prefix="/users",
    tags=["User Management"],
)

# ──────────────────────────────────────────────
# GET /users/  — List/search all users (Librarian only)
# ──────────────────────────────────────────────
@router.get(
    "/",
    response_model=list[UserResponse],
    summary="Get or search all users",
)
def get_users(
    search: Optional[str] = Query(None, description="Search term for username or email"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_librarian),
):
    """Retrieve a list of all users or filter them by search string."""
    query = db.query(User)
    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            (User.username.ilike(search_term)) | 
            (User.email.ilike(search_term))
        )
    return query.all()

# ──────────────────────────────────────────────
# GET /users/{user_id}  — View user profile (Self or Librarian)
# ──────────────────────────────────────────────
@router.get(
    "/{user_id}",
    response_model=UserResponse,
    summary="Get user profile by ID",
)
def get_user_profile(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve details for a single user. Member can only view their own profile."""
    if current_user.role != "LIBRARIAN" and current_user.id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view this profile",
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    return user

# ──────────────────────────────────────────────
# PUT /users/{user_id}/status  — Enable/disable user (Librarian only)
# ──────────────────────────────────────────────
@router.put(
    "/{user_id}/status",
    response_model=UserResponse,
    summary="Toggle user active status",
)
def update_user_status(
    user_id: int,
    status_data: UserStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_librarian),
):
    """Activate or deactivate a user account."""
    if current_user.id == user_id and not status_data.isActive:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Admins/Librarians cannot deactivate their own accounts.",
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    
    user.isActive = status_data.isActive
    db.commit()
    db.refresh(user)
    return user

# ──────────────────────────────────────────────
# DELETE /users/{user_id}  — Delete user account (Librarian only)
# ──────────────────────────────────────────────
@router.delete(
    "/{user_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete a user account",
)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_librarian),
):
    """Permanently delete a user account."""
    if current_user.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Admins/Librarians cannot delete their own accounts.",
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    
    db.delete(user)
    db.commit()
    return {"detail": f"User '{user.username}' deleted successfully"}
