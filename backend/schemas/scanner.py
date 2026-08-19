from pydantic import BaseModel, Field
from typing import List, Optional


class ScanRequest(BaseModel):
    text: str = Field(..., description="The user content to scan for sensitive information")


class Finding(BaseModel):
    type: str = Field(..., description="Category of the sensitive finding")
    severity: str = Field(..., description="Severity level: CRITICAL, HIGH, MEDIUM, or LOW")
    masked_value: str = Field(..., description="Partially masked representation of the sensitive value")
    explanation: str = Field(..., description="Why this finding poses an AI security/privacy risk")
    recommendation: str = Field(..., description="Actionable recommendation to remediate the issue")
    start: Optional[int] = Field(None, description="Start index in the original text")
    end: Optional[int] = Field(None, description="End index in the original text")


class ScanResponse(BaseModel):
    risk_score: int = Field(..., ge=0, le=100, description="Calculated deterministic risk score (0-100)")
    risk_level: str = Field(..., description="Calculated risk category: LOW, MEDIUM, HIGH, or CRITICAL")
    findings: List[Finding] = Field(default_factory=list, description="List of detected security findings")
    sanitized_text: str = Field(..., description="Content with sensitive data replaced with [REDACTED]")
    recommendations: List[str] = Field(default_factory=list, description="Overall security recommendations based on findings")
