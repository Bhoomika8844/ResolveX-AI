
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey
)
from sqlalchemy.sql import func

from app.database.session import Base


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)

    ticket_id = Column(
        Integer,
        ForeignKey("tickets.id"),
        nullable=True
    )

    # User who initiated the AI analysis
    created_by = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True
    )

    customer_message = Column(Text, nullable=False)

    generated_response = Column(Text, nullable=False)

    quality_score = Column(Integer, nullable=True)

    quality_decision = Column(String(30), nullable=False)

    status = Column(
        String(30),
        default="Pending",
        nullable=False
    )

    reviewer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True
    )

    reviewer_feedback = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    reviewed_at = Column(DateTime(timezone=True), nullable=True)
