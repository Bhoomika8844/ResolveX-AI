
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional


# =====================================
# CREATE REVIEW REQUEST
# =====================================

class ReviewCreate(BaseModel):
    ticket_id: Optional[int] = None

    customer_message: str = Field(min_length=1)

    generated_response: str = Field(min_length=1)

    quality_score: Optional[int] = Field(
        default=None,
        ge=0,
        le=100
    )

    quality_decision: str = Field(
        pattern="^(REVIEW|FAIL)$"
    )


# =====================================
# APPROVE / REJECT REQUEST
# =====================================

class ReviewDecision(BaseModel):
    generated_response: str = Field(min_length=1)

    reviewer_feedback: Optional[str] = None


# =====================================
# REVIEW RESPONSE
# =====================================

class ReviewResponse(BaseModel):
    id: int

    ticket_id: Optional[int]
    created_by: Optional[int]

    customer_message: str
    generated_response: str

    quality_score: Optional[int]
    quality_decision: str

    status: str

    reviewer_id: Optional[int]
    reviewer_feedback: Optional[str]

    model_config = ConfigDict(from_attributes=True)
