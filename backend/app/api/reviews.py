
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.review import Review
from app.models.user import User
from app.schemas.review import (
    ReviewCreate,
    ReviewDecision,
    ReviewResponse
)
from app.api.auth import get_current_user


router = APIRouter(
    prefix="/api/reviews",
    tags=["Review & Approval"]
)


@router.post("/", response_model=ReviewResponse)
def create_review(
    request: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    review = Review(
        ticket_id=request.ticket_id,
        created_by=current_user.id,
        customer_message=request.customer_message,
        generated_response=request.generated_response,
        quality_score=request.quality_score,
        quality_decision=request.quality_decision,
        status="Pending"
    )

    db.add(review)
    db.commit()
    db.refresh(review)

    return review


@router.get("/", response_model=list[ReviewResponse])
def get_reviews(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return (
        db.query(Review)
        .filter(Review.created_by == current_user.id)
        .order_by(Review.created_at.desc())
        .all()
    )


@router.get("/{review_id}", response_model=ReviewResponse)
def get_review(
    review_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    review = (
        db.query(Review)
        .filter(
            Review.id == review_id,
            Review.created_by == current_user.id
        )
        .first()
    )

    if not review:
        raise HTTPException(404, "Review not found")

    return review


@router.put("/{review_id}/approve", response_model=ReviewResponse)
def approve_review(
    review_id: int,
    request: ReviewDecision,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    review = (
        db.query(Review)
        .filter(
            Review.id == review_id,
            Review.created_by == current_user.id
        )
        .first()
    )

    if not review:
        raise HTTPException(404, "Review not found")

    if review.status != "Pending":
        raise HTTPException(400, "Review already processed")

    review.generated_response = request.generated_response
    review.reviewer_id = current_user.id
    review.reviewer_feedback = request.reviewer_feedback
    review.status = "Approved"
    review.reviewed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(review)

    return review


@router.put("/{review_id}/reject", response_model=ReviewResponse)
def reject_review(
    review_id: int,
    request: ReviewDecision,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    review = (
        db.query(Review)
        .filter(
            Review.id == review_id,
            Review.created_by == current_user.id
        )
        .first()
    )

    if not review:
        raise HTTPException(404, "Review not found")

    if review.status != "Pending":
        raise HTTPException(400, "Review already processed")

    review.generated_response = request.generated_response
    review.reviewer_id = current_user.id
    review.reviewer_feedback = request.reviewer_feedback
    review.status = "Rejected"
    review.reviewed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(review)

    return review
