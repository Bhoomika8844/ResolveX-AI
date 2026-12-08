
import uuid
import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.ticket import Ticket
from app.models.user import User
from app.schemas.ticket import (
    TicketCreate,
    TicketResponse,
    TicketCreateResponse
)
from app.api.auth import get_current_user
from app.workflows.support_workflow import support_graph


logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/tickets", tags=["Tickets"])


@router.post(
    "/",
    response_model=TicketCreateResponse,
    status_code=status.HTTP_201_CREATED
)
def create_ticket(
    ticket_data: TicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 1. Create and save the ticket
    ticket = Ticket(
        ticket_number=f"RX-{uuid.uuid4().hex[:8].upper()}",
        customer_name=ticket_data.customer_name,
        customer_email=ticket_data.customer_email,
        subject=ticket_data.subject,
        description=ticket_data.description,
        created_by=current_user.id
    )

    db.add(ticket)
    db.commit()
    db.refresh(ticket)

    # 2. Automatically execute the LangGraph workflow
    try:
        workflow_result = support_graph.invoke({
            "customer_message": ticket.description
        })

        # 3. Update ticket classification details
        classification = workflow_result.get("classification", {})

        if classification.get("category"):
            ticket.category = classification["category"]

        if classification.get("priority"):
            ticket.priority = classification["priority"]

        db.commit()
        db.refresh(ticket)

        ai_workflow = {
            "success": True,
            "classification": workflow_result.get("classification"),
            "escalation": workflow_result.get("escalation"),
            "generated_response": workflow_result.get("generated_response"),
            "sources": workflow_result.get("sources", []),
            "quality_evaluation": workflow_result.get("quality_evaluation"),
            "final_status": workflow_result.get("final_status")
        }

    except Exception:
        logger.exception("ResolveX AI workflow failed for ticket %s", ticket.ticket_number)

        # The ticket remains saved even if AI processing fails
        ai_workflow = {
            "success": False,
            "message": "Ticket was saved, but AI processing could not be completed."
        }

    # 4. Return ticket information and AI results
    ticket_response = TicketResponse.model_validate(ticket).model_dump()

    return {
        **ticket_response,
        "ai_workflow": ai_workflow
    }


@router.get("/", response_model=list[TicketResponse])
def get_tickets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return (
        db.query(Ticket)
        .filter(Ticket.created_by == current_user.id)
        .order_by(Ticket.created_at.desc())
        .all()
    )


@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    ticket = db.query(Ticket).filter(
        Ticket.id == ticket_id,
        Ticket.created_by == current_user.id
    ).first()

    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    return ticket
