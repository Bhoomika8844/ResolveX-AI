
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database.session import Base


class AgentActivity(Base):
    __tablename__ = "agent_activities"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    agent_name = Column(String(100), nullable=False)

    status = Column(
        String(30),
        nullable=False,
        default="Completed"
    )

    input_summary = Column(Text, nullable=True)
    output_summary = Column(Text, nullable=True)

    duration_ms = Column(Integer, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
