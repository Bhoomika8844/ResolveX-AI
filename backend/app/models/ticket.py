
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database.session import Base


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)

    ticket_number = Column(String(30), unique=True, index=True, nullable=False)

    customer_name = Column(String(100), nullable=False)
    customer_email = Column(String(255), nullable=False)

    subject = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)

    category = Column(String(100), default="Unclassified")
    priority = Column(String(30), default="Medium")
    status = Column(String(30), default="Open")

    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )
