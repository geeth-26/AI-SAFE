from fastapi import APIRouter, HTTPException, status

from schemas.tutor import TutorChatRequest, TutorChatResponse
from services.llm_service import ask_tutor


router = APIRouter()


@router.post(
    "/tutor/chat",
    response_model=TutorChatResponse,
    status_code=status.HTTP_200_OK,
    summary="Ask AI-SAFE Security Tutor powered by Google Gemini",
    description=(
        "Provides dynamic cybersecurity and AI safety "
        "educational responses using Google Gemini LLM."
    ),
)
async def chat_with_tutor(
    request: TutorChatRequest
) -> TutorChatResponse:
    """
    Handles user queries for the AI Security Tutor.

    Never persists conversations or logs sensitive credentials.
    """

    # Validate empty message
    if not request.message or not request.message.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message cannot be empty.",
        )

    try:
        # Send the user's message to the AI tutor
        result = await ask_tutor(
            request.message.strip()
        )

        return TutorChatResponse(
            response=result.get(
                "response",
                "No response available.",
            ),
            topic=result.get(
                "topic",
                "AI Safety & Security Awareness",
            ),
        )

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=(
                "An error occurred while processing tutor chat: "
                f"{str(exc)}"
            ),
        )