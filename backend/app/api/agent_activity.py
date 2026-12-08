
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.api.auth import get_current_user
from app.models.user import User
from app.models.agent_activity import AgentActivity

router = APIRouter(
    prefix="/api/agent-activity",
    tags=["Agent Activity"]
)


@router.get("/")
def get_agent_activity(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    activities = (
        db.query(AgentActivity)
        .filter(AgentActivity.user_id == current_user.id)
        .order_by(AgentActivity.created_at.desc())
        .limit(100)
        .all()
    )

    return {
        "success": True,
        "total": len(activities),
        "activities": [
            {
                "id": activity.id,
                "agent_name": activity.agent_name,
                "status": activity.status,
                "input_summary": activity.input_summary,
                "output_summary": activity.output_summary,
                "duration_ms": activity.duration_ms,
                "created_at": activity.created_at
            }
            for activity in activities
        ]
    }
