
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime


class TicketCreate(BaseModel):
    customer_name: str = Field(min_length=2, max_length=100)
    customer_email: EmailStr
    subject: str = Field(min_length=3, max_length=255)
    description: str = Field(min_length=10)


class TicketResponse(BaseModel):
    id: int
    ticket_number: str
    customer_name: str
    customer_email: EmailStr
    subject: str
    description: str
    category: str
    priority: str
    status: str
    created_by: int
    created_at: datetime

    model_config = {"from_attributes": True}


class TicketCreateResponse(TicketResponse):
    ai_workflow: dict | None = None
