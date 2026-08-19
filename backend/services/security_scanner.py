import re
from typing import List, Dict, Any, Tuple
from schemas.scanner import Finding, ScanResponse

# Severity weights for risk scoring
SEVERITY_WEIGHTS = {
    "CRITICAL": 40,
    "HIGH": 25,
    "MEDIUM": 15,
    "LOW": 5,
}

# --- Masking Helpers ---

def mask_email(email: str) -> str:
    """Mask email preserving first 2 chars of username and domain: ge****@gmail.com"""
    if "@" not in email:
        return mask_generic(email)
    user, domain = email.split("@", 1)
    if len(user) <= 2:
        masked_user = user[0] + "*"
    else:
        masked_user = user[:2] + "****"
    return f"{masked_user}@{domain}"


def mask_phone(phone: str) -> str:
    """Mask phone keeping first 2 and last 2 digits: 98******10"""
    clean_digits = re.sub(r"\D", "", phone)
    if len(clean_digits) >= 6:
        return f"{clean_digits[:2]}{'*' * (len(clean_digits) - 4)}{clean_digits[-2:]}"
    return mask_generic(phone)


def mask_card(card: str) -> str:
    """Mask credit/debit card showing only first 4 and last 4: 4111-****-****-1111"""
    clean = re.sub(r"[\s-]", "", card)
    if len(clean) >= 12:
        return f"{clean[:4]}-****-****-{clean[-4:]}"
    return mask_generic(card)


def mask_api_key(key: str) -> str:
    """Mask API key keeping prefix and last 2 characters: sk-12**********89"""
    if len(key) <= 8:
        return "*" * len(key)
    prefix_len = 4 if len(key) > 15 else 2
    suffix_len = 2
    masked_middle = "*" * max(6, len(key) - (prefix_len + suffix_len))
    return f"{key[:prefix_len]}{masked_middle}{key[-suffix_len:]}"


def mask_ssn(ssn: str) -> str:
    """Mask SSN / National ID: ***-**-6789"""
    clean = re.sub(r"\D", "", ssn)
    if len(clean) == 9:
        return f"***-**-{clean[-4:]}"
    return mask_generic(ssn)


def mask_generic(val: str) -> str:
    """Mask generic values showing first 1-2 and last 1-2 characters"""
    val = val.strip()
    if len(val) <= 4:
        return "*" * len(val)
    prefix_len = 2 if len(val) >= 6 else 1
    suffix_len = 2 if len(val) >= 6 else 1
    return f"{val[:prefix_len]}{'*' * (len(val) - (prefix_len + suffix_len))}{val[-suffix_len:]}"


# --- Detection Rules ---

PATTERNS = [
    # 1. API Keys, Tokens & Private Keys (CRITICAL)
    {
        "type": "API Key / Token",
        "severity": "CRITICAL",
        "regex": re.compile(r"\b(sk-(?:proj-)?[a-zA-Z0-9_\-]{20,})\b"),
        "mask_fn": mask_api_key,
        "explanation": "OpenAI / LLM API keys grant direct administrative or billing access to models. Sharing this in an AI prompt risks unauthorized usage, cost surges, and prompt extraction.",
        "recommendation": "Rotate this API key immediately and use environment variables instead of pasting keys into prompt templates.",
    },
    {
        "type": "API Key / Token",
        "severity": "CRITICAL",
        "regex": re.compile(r"\b(hf_[a-zA-Z0-9]{34,}|gh[pousr]_[A-Za-z0-9_]{36,}|AKIA[0-9A-Z]{16})\b"),
        "mask_fn": mask_api_key,
        "explanation": "Platform access token (Hugging Face, GitHub, or AWS) detected. Exposing developer tokens to external LLMs can lead to repository compromise and cloud infrastructure takeover.",
        "recommendation": "Revoke the exposed token from your provider dashboard and restrict IAM permissions.",
    },
    {
        "type": "Private Key",
        "severity": "CRITICAL",
        "regex": re.compile(r"-----BEGIN\s+(?:RSA|EC|DSA|OPENSSH|PGP|ENCRYPTED|PRIVATE)\s+KEY-----[\s\S]*?-----END\s+(?:RSA|EC|DSA|OPENSSH|PGP|ENCRYPTED|PRIVATE)\s+KEY-----"),
        "mask_fn": lambda v: "-----BEGIN PRIVATE KEY-----\n[REDACTED_RSA_BLOB]\n-----END PRIVATE KEY-----",
        "explanation": "Cryptographic private key detected. Private keys decrypt communication channels, sign authentication tokens, and grant root SSH access.",
        "recommendation": "Regenerate this cryptographic key pair and ensure private keys never leave local HSMs or secure vaults.",
    },
    {
        "type": "Generic Secret / Token",
        "severity": "CRITICAL",
        "regex": re.compile(r"(?:api[_-]?key|secret[_-]?token|auth[_-]?token|access[_-]?token|bearer)\s*[:=]\s*['\"]?([a-zA-Z0-9_\-\.]{16,})['\"]?", re.IGNORECASE),
        "mask_fn": mask_api_key,
        "explanation": "Generic secret or authentication token detected in key-value assignment.",
        "recommendation": "Remove hardcoded credentials and load them dynamically via secure secret management tools.",
    },

    # 2. Passwords & Database Credentials (CRITICAL)
    {
        "type": "Password / Credential",
        "severity": "CRITICAL",
        "regex": re.compile(r"(?:password|passwd|pwd|passphrase|secret_key|db_pass|root_pass)\s*[:=]\s*['\"]([^'\"\r\n]{4,})['\"]", re.IGNORECASE),
        "mask_fn": lambda v: mask_generic(v),
        "explanation": "Plaintext password or database passphrase detected. Submitting credentials to public AI models exposes internal authentication endpoints to potential inference logging and third-party data collection.",
        "recommendation": "Change the password immediately and use secret managers (e.g. AWS Secrets Manager, HashiCorp Vault).",
    },

    # 3. Financial Data (CRITICAL)
    {
        "type": "Payment Card",
        "severity": "CRITICAL",
        "regex": re.compile(r"\b(?:4[0-9]{3}[-\s]?[0-9]{4}[-\s]?[0-9]{4}[-\s]?[0-9]{4}|5[1-5][0-9]{2}[-\s]?[0-9]{4}[-\s]?[0-9]{4}[-\s]?[0-9]{4}|3[47][0-9]{2}[-\s]?[0-9]{6}[-\s]?[0-9]{5}|6011[-\s]?[0-9]{4}[-\s]?[0-9]{4}[-\s]?[0-9]{4})\b"),
        "mask_fn": mask_card,
        "explanation": "Credit/debit card primary account number (PAN) detected. Sharing payment details violates PCI-DSS compliance and risks financial fraud.",
        "recommendation": "Never input raw payment credentials into AI chat interfaces or automated evaluation prompts.",
    },

    # 4. Government IDs & SSN (HIGH)
    {
        "type": "Government ID / SSN",
        "severity": "HIGH",
        "regex": re.compile(r"\b(?!000|666|9\d{2})\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b"),
        "mask_fn": mask_ssn,
        "explanation": "US Social Security Number (SSN) pattern detected. PII of this classification is regulated under GDPR/CCPA and could cause severe identity theft.",
        "recommendation": "Mask or redact national identifier numbers before sharing contextual data with AI systems.",
    },
    {
        "type": "Government ID / Aadhaar",
        "severity": "HIGH",
        "regex": re.compile(r"\b[2-9]\d{3}\s\d{4}\s\d{4}\b"),
        "mask_fn": lambda v: f"{v[:4]} **** **** {v[-2:]}" if len(v) >= 12 else mask_generic(v),
        "explanation": "National citizen identification number (e.g. Aadhaar pattern) detected.",
        "recommendation": "Redact government identification numbers to avoid personal privacy violations.",
    },

    # 5. Database Connection Strings & Internal URLs (HIGH)
    {
        "type": "Database Connection String",
        "severity": "HIGH",
        "regex": re.compile(r"\b(?:postgres|postgresql|mongodb(?:\+srv)?|mysql|redis):\/\/[^\s'\"<>]+\b", re.IGNORECASE),
        "mask_fn": lambda v: re.sub(r"://([^:@]+):([^@]+)@", "://[USER]:[REDACTED]@", v),
        "explanation": "Database connection URI with embedded host/port or credentials detected. This could allow attackers to access internal storage directly.",
        "recommendation": "Use abstracted connection references and store connection strings in environment configuration.",
    },
    {
        "type": "Internal URL / IP Address",
        "severity": "MEDIUM",
        "regex": re.compile(r"\b(?:https?:\/\/)?(?:192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|localhost|127\.0\.0\.1)(?::\d+)?(?:\/[^\s'\"<>]*)?\b", re.IGNORECASE),
        "mask_fn": lambda v: mask_generic(v),
        "explanation": "Private intranet IP or localhost endpoint detected. Exposing network topology aids adversaries in Server-Side Request Forgery (SSRF) and reconnaissance.",
        "recommendation": "Sanitize internal hostnames and IP addresses to prevent exposing network architecture.",
    },

    # 6. Contact Information / PII (MEDIUM)
    {
        "type": "Email Address",
        "severity": "MEDIUM",
        "regex": re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"),
        "mask_fn": mask_email,
        "explanation": "Personal or corporate email address detected. AI model vendors may retain prompts for training, resulting in unwanted data exposure or phishing target lists.",
        "recommendation": "Use synthetic emails (e.g. user@example.com) for prompt design and model evaluation.",
    },
    {
        "type": "Phone Number",
        "severity": "MEDIUM",
        "regex": re.compile(r"\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b"),
        "mask_fn": mask_phone,
        "explanation": "Phone number detected. Personally identifiable phone numbers must be protected against unsolicited contact and SIM swapping risks.",
        "recommendation": "Replace real contact numbers with standardized dummy placeholders.",
    },

    # 7. Confidential & Proprietary Keywords (LOW)
    {
        "type": "Sensitive Keyword",
        "severity": "LOW",
        "regex": re.compile(r"\b(CONFIDENTIAL|INTERNAL ONLY|STRICTLY PRIVATE|DO NOT DISTRIBUTE|TOP SECRET|TRADE SECRET|PROPRIETARY|PRIVILEGED)\b", re.IGNORECASE),
        "mask_fn": lambda v: f"[{v.upper()}]",
        "explanation": "Corporate classification markers indicate restricted material that may be protected by non-disclosure agreements (NDAs).",
        "recommendation": "Verify whether corporate governance policies permit sharing proprietary documents with third-party LLMs.",
    },
]


def scan_text(text: str) -> ScanResponse:
    """
    Scans user text deterministically for security vulnerabilities and sensitive data.
    Does NOT persist or log any input data.
    """
    if not text or not text.strip():
        return ScanResponse(
            risk_score=0,
            risk_level="LOW",
            findings=[],
            sanitized_text="",
            recommendations=["No content provided. Paste text to run a security scan."],
        )

    raw_matches: List[Dict[str, Any]] = []

    # Run all pattern matchers
    for rule in PATTERNS:
        for match in rule["regex"].finditer(text):
            # Extract matched group or entire match
            matched_str = match.group(1) if match.lastindex and match.lastindex >= 1 else match.group(0)
            start_pos = match.start(1) if match.lastindex and match.lastindex >= 1 else match.start(0)
            end_pos = match.end(1) if match.lastindex and match.lastindex >= 1 else match.end(0)

            # Skip trivial false positives (e.g. empty strings)
            if not matched_str.strip():
                continue

            raw_matches.append({
                "type": rule["type"],
                "severity": rule["severity"],
                "raw_value": matched_str,
                "masked_value": rule["mask_fn"](matched_str),
                "explanation": rule["explanation"],
                "recommendation": rule["recommendation"],
                "start": start_pos,
                "end": end_pos,
                "weight": SEVERITY_WEIGHTS.get(rule["severity"], 5),
            })

    # Deduplicate overlapping spans (prioritize higher severity, then longer span)
    raw_matches.sort(key=lambda m: (-m["weight"], -(m["end"] - m["start"]), m["start"]))
    
    selected_matches: List[Dict[str, Any]] = []
    for match in raw_matches:
        # Check overlap with already selected matches
        overlaps = False
        for selected in selected_matches:
            if not (match["end"] <= selected["start"] or match["start"] >= selected["end"]):
                overlaps = True
                break
        if not overlaps:
            selected_matches.append(match)

    # Sort selected matches chronologically by position in text
    selected_matches.sort(key=lambda m: m["start"])

    # Calculate deterministic risk score
    total_score = sum(m["weight"] for m in selected_matches)
    risk_score = min(100, total_score)

    # Determine risk level
    if risk_score >= 75:
        risk_level = "CRITICAL"
    elif risk_score >= 50:
        risk_level = "HIGH"
    elif risk_score >= 25:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    # Generate Sanitized Text (replace detected spans with [REDACTED])
    # Build text from original using reverse index replacements
    sanitized_chars = list(text)
    for match in sorted(selected_matches, key=lambda m: m["start"], reverse=True):
        start = match["start"]
        end = match["end"]
        sanitized_chars[start:end] = list("[REDACTED]")
    sanitized_text = "".join(sanitized_chars)

    # Convert to Finding objects
    findings = [
        Finding(
            type=m["type"],
            severity=m["severity"],
            masked_value=m["masked_value"],
            explanation=m["explanation"],
            recommendation=m["recommendation"],
            start=m["start"],
            end=m["end"],
        )
        for m in selected_matches
    ]

    # Generate contextual recommendations
    recommendations_set = set()
    for f in findings:
        recommendations_set.add(f.recommendation)
    
    if not recommendations_set:
        recommendations = ["No critical vulnerabilities detected. Content appears clean of common PII and API credentials."]
    else:
        recommendations = list(recommendations_set)

    return ScanResponse(
        risk_score=risk_score,
        risk_level=risk_level,
        findings=findings,
        sanitized_text=sanitized_text,
        recommendations=recommendations,
    )
