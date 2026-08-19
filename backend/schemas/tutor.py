from pydantic import BaseModel, Field
from typing import Optional


class TutorChatRequest(BaseModel):
    message: str = Field(..., description="User query, question, or security scenario for the AI Tutor")


class TutorChatResponse(BaseModel):
    response: str = Field(..., description="Educational AI response from Gemini")
    topic: Optional[str] = Field(None, description="Identified cybersecurity or AI safety topic")
