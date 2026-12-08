
import json

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.auth import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.models.review import Review

from app.agents.classification_agent import classify_customer_ticket
from app.agents.response_agent import generate_support_response
from app.agents.escalation_agent import analyze_escalation
from app.agents.quality_evaluator_agent import evaluate_support_response

from app.workflows.support_workflow import support_graph


router = APIRouter(prefix="/api/ai", tags=["AI Agents"])


# ==========================================
# REQUEST SCHEMAS
# ==========================================

class ClassificationRequest(BaseModel):
    ticket_text: str = Field(min_length=10, max_length=8000)


class ResponseRequest(BaseModel):
    customer_message: str = Field(min_length=10, max_length=8000)


class EscalationRequest(BaseModel):
    customer_message: str = Field(min_length=10, max_length=8000)


class QualityEvaluationRequest(BaseModel):
    customer_message: str = Field(min_length=10, max_length=8000)
    generated_response: str = Field(min_length=10, max_length=8000)
    policy_context: str = Field(min_length=10, max_length=12000)


class WorkflowRequest(BaseModel):
    customer_message: str = Field(min_length=10, max_length=8000)


# ==========================================
# CLASSIFICATION AGENT
# ==========================================

@router.post("/classify")
def classify_ticket(
    request: ClassificationRequest,
    current_user: User = Depends(get_current_user),
):
    try:
        classification = classify_customer_ticket(request.ticket_text)

        return {
            "success": True,
            "agent": "Classification Agent",
            "classification": classification
        }

    except (json.JSONDecodeError, ValueError):
        raise HTTPException(
            status_code=502,
            detail="AI returned an invalid classification. Please try again."
        )

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Could not connect to or receive a response from Ollama."
        )


# ==========================================
# RESPONSE GENERATION AGENT
# ==========================================

@router.post("/generate-response")
def generate_response(
    request: ResponseRequest,
    current_user: User = Depends(get_current_user),
):
    try:
        return generate_support_response(request.customer_message)

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Could not generate a customer support response."
        )


# ==========================================
# ESCALATION AGENT
# ==========================================

@router.post("/escalate")
def escalate_ticket(
    request: EscalationRequest,
    current_user: User = Depends(get_current_user),
):
    try:
        return analyze_escalation(request.customer_message)

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Could not analyze the escalation request."
        )


# ==========================================
# QUALITY EVALUATION AGENT
# ==========================================

@router.post("/evaluate-quality")
def evaluate_response_quality(
    request: QualityEvaluationRequest,
    current_user: User = Depends(get_current_user),
):
    try:
        return evaluate_support_response(
            customer_message=request.customer_message,
            generated_response=request.generated_response,
            policy_context=request.policy_context
        )

    except (json.JSONDecodeError, ValueError):
        raise HTTPException(
            status_code=502,
            detail="Quality Evaluation Agent returned an invalid evaluation."
        )

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Could not evaluate the customer support response."
        )


# ==========================================
# COMPLETE LANGGRAPH WORKFLOW
# ==========================================

@router.post("/analyze-workflow")
def analyze_complete_workflow(
    request: WorkflowRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:

        # Execute LangGraph and pass database session
        # and authenticated user ID to agent nodes.
        result = support_graph.invoke(
            {
                "customer_message": request.customer_message
            },
            config={
                "configurable": {
                    "db": db,
                    "user_id": current_user.id
                }
            }
        )

        final_status = result.get("final_status")

        generated_response = (
            result.get("generated_response") or ""
        )

        quality_data = (
            result.get("quality_evaluation") or {}
        )

        if isinstance(quality_data, dict):
            quality_details = quality_data
        else:
            quality_details = {}

        quality_score = quality_details.get("quality_score")

        quality_decision = quality_details.get(
            "decision",
            "REVIEW"
        )

        # Safely convert quality score.
        try:
            quality_score = int(round(float(quality_score)))

            if not 0 <= quality_score <= 100:
                quality_score = None

        except (TypeError, ValueError):
            quality_score = None

        # Validate human-review decision.
        if quality_decision not in ["REVIEW", "FAIL"]:
            quality_decision = "REVIEW"

        review_id = None

        # ======================================
        # SAVE HUMAN REVIEW RECORD
        # ======================================

        if final_status == "AWAITING_HUMAN_REVIEW":

            if (
                not isinstance(generated_response, str)
                or not generated_response.strip()
            ):
                raise ValueError(
                    "No generated response available for review."
                )

            review = Review(
                ticket_id=None,
                created_by=current_user.id,
                customer_message=request.customer_message,
                generated_response=generated_response,
                quality_score=quality_score,
                quality_decision=quality_decision,
                status="Pending"
            )

            db.add(review)
            db.commit()
            db.refresh(review)

            review_id = review.id

        # ======================================
        # API RESPONSE
        # ======================================

        return {
            "success": True,
            "agent": "ResolveX AI Workflow",
            "classification": result.get("classification"),
            "escalation": result.get("escalation"),
            "generated_response": generated_response,
            "policy_context": result.get("policy_context"),
            "sources": result.get("sources", []),
            "quality_evaluation": quality_data,
            "final_status": final_status,
            "review_id": review_id
        }

    except Exception as error:

        db.rollback()

        # Print actual error in backend terminal for debugging.
        print(
            "ResolveX workflow error:",
            type(error).__name__,
            str(error)
        )

        raise HTTPException(
            status_code=503,
            detail="ResolveX AI workflow could not complete. Please try again."
        )
