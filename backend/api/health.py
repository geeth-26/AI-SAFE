from fastapi import APIRouter
from schemas.health import HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def get_health() -> HealthResponse:
    """
    Health check endpoint to verify backend operational status.
    Returns: {"status": "ok"}
    """
    return HealthResponse(status="ok")
