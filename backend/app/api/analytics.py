
from datetime import date, timedelta
from collections import Counter

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.api.auth import get_current_user
from app.models.user import User
from app.models.ticket import Ticket
from app.models.review import Review

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/")
def get_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    tickets = (
        db.query(Ticket)
        .filter(Ticket.created_by == current_user.id)
        .all()
    )

    reviews = (
        db.query(Review)
        .filter(Review.created_by == current_user.id)
        .all()
    )

    # Ticket statistics
    total_tickets = len(tickets)

    status_counts = Counter(
        (ticket.status or "Open").strip().title()
        for ticket in tickets
    )

    priority_counts = Counter(
        (ticket.priority or "Medium").strip().title()
        for ticket in tickets
    )

    category_counts = Counter(
        (ticket.category or "Unclassified").strip()
        for ticket in tickets
    )

    resolved_tickets = sum(
        count for status, count in status_counts.items()
        if status.lower() in ["resolved", "closed"]
    )

    open_tickets = status_counts.get("Open", 0)
    pending_tickets = status_counts.get("Pending", 0)

    resolution_rate = (
        round(resolved_tickets / total_tickets * 100, 2)
        if total_tickets else 0
    )

    # AI review statistics
    total_reviews = len(reviews)

    scored_reviews = [
        review.quality_score
        for review in reviews
        if review.quality_score is not None
    ]

    average_quality_score = (
        round(sum(scored_reviews) / len(scored_reviews), 2)
        if scored_reviews else 0
    )

    review_status_counts = Counter(
        (review.status or "Pending").strip().title()
        for review in reviews
    )

    quality_decision_counts = Counter(
        (review.quality_decision or "Unknown").strip().upper()
        for review in reviews
    )

    # Seven-day ticket trend
    today = date.today()
    start_date = today - timedelta(days=6)

    daily_counts = {
        (start_date + timedelta(days=i)).isoformat(): 0
        for i in range(7)
    }

    for ticket in tickets:
        if ticket.created_at:
            ticket_date = ticket.created_at.date()

            if start_date <= ticket_date <= today:
                daily_counts[ticket_date.isoformat()] += 1

    ticket_trend = [
        {"date": day, "tickets": count}
        for day, count in daily_counts.items()
    ]

    return {
        "success": True,
        "summary": {
            "total_tickets": total_tickets,
            "resolved_tickets": resolved_tickets,
            "open_tickets": open_tickets,
            "pending_tickets": pending_tickets,
            "resolution_rate": resolution_rate,
            "total_ai_reviews": total_reviews,
            "average_quality_score": average_quality_score
        },
        "ticket_status": dict(status_counts),
        "priority_distribution": dict(priority_counts),
        "category_distribution": dict(category_counts),
        "review_status": dict(review_status_counts),
        "quality_decisions": dict(quality_decision_counts),
        "ticket_trend": ticket_trend
    }
