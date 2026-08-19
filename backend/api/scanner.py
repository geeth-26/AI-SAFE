from fastapi import APIRouter, HTTPException, status
from schemas.scanner import ScanRequest, ScanResponse
from services.security_scanner import scan_text

router = APIRouter()


@router.post(
    "/scan/text",
    response_model=ScanResponse,
    status_code=status.HTTP_200_OK,
    summary="Scan text for sensitive data and AI security risks",
    description="Analyzes input text deterministically for API keys, passwords, PII, payment info, and sensitive tokens. Returns risk score, masked findings, and sanitized text."
)
def scan_content(request: ScanRequest) -> ScanResponse:
    """
    Scans user text and returns security risk analysis.
    Does NOT log or persist sensitive text to disk or database.
    """
    try:
        return scan_text(request.text)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during security scanning: {str(exc)}"
        )
