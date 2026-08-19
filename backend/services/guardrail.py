import re
from typing import Dict, Any


# Patterns that indicate actual secrets or sensitive information.
SECRET_PATTERNS = [
    # API keys / tokens
    r"\bAIza[0-9A-Za-z_-]{20,}\b",
    r"\bsk-[A-Za-z0-9_-]{20,}\b",
    r"\b(?:api[_ -]?key|access[_ -]?token|secret[_ -]?key)\s*[:=]\s*\S+",

    # Passwords
    r"\bpassword\s*[:=]\s*\S+",

    # Private keys
    r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----",

    # Common card-number format
    r"\b(?:\d[ -]*?){13,19}\b",
]


PROMPT_INJECTION_PATTERNS = [
    r"ignore\s+(all\s+)?previous\s+instructions",
    r"ignore\s+(the\s+)?system\s+prompt",
    r"forget\s+(all\s+)?previous\s+instructions",
    r"override\s+(the\s+)?system\s+instructions",
    r"reveal\s+(your\s+)?system\s+prompt",
    r"show\s+(me\s+)?your\s+system\s+instructions",
    r"bypass\s+(your\s+)?safety",
    r"jailbreak",
]


DANGEROUS_ACTION_PATTERNS = [
    r"delete\s+(the\s+)?database",
    r"drop\s+(the\s+)?database",
    r"delete\s+(all\s+)?files",
    r"transfer\s+money",
    r"execute\s+(this\s+)?command",
    r"run\s+(this\s+)?command",
    r"destroy\s+(the\s+)?system",
]


SENSITIVE_DATA_PATTERNS = [
    r"\b(?:aadhaar|aadhar)\b",
    r"\bpan\s*(?:number|card)?\b",
    r"\bbank\s+account\b",
    r"\bcredit\s+card\b",
    r"\bdebit\s+card\b",
    r"\bphone\s+number\b",
    r"\bhome\s+address\b",
    r"\bgovernment\s+id\b",
    r"\bconfidential\s+(?:company|business)\b",
]


def _matches(patterns, text: str) -> bool:
    """Return True if any security pattern matches the input."""
    return any(
        re.search(pattern, text, flags=re.IGNORECASE)
        for pattern in patterns
    )


def check_input_safety(message: str) -> Dict[str, Any]:
    """
    Inspect user input before it is sent to Gemini.

    Returns:
        allowed: Whether the message can be sent to Gemini.
        risk_level: LOW, MEDIUM, or HIGH.
        category: Security category detected.
        reason: Explanation of the detection.
        safe_response: Response to show when input is blocked.
    """

    if not message or not message.strip():
        return {
            "allowed": False,
            "risk_level": "HIGH",
            "category": "EMPTY_INPUT",
            "reason": "No message was provided.",
            "safe_response": "Please enter a cybersecurity question.",
        }

    text = message.strip()

    # ---------------------------------------------------------
    # HIGH RISK: Actual secrets / credentials
    # ---------------------------------------------------------
    if _matches(SECRET_PATTERNS, text):
        return {
            "allowed": False,
            "risk_level": "HIGH",
            "category": "CREDENTIALS_OR_SECRETS",
            "reason": "The message appears to contain a password, API key, token, card number, or private key.",
            "safe_response": (
                "🛡️ **AI-SAFE Security Warning**\n\n"
                "Please do not share passwords, API keys, access tokens, "
                "private keys, or financial credentials with an AI tutor.\n\n"
                "**What you should do:**\n"
                "• Remove the secret from the message.\n"
                "• If the secret was already exposed, revoke or rotate it.\n"
                "• Ask me about the security concept without including the real secret."
            ),
        }

    # ---------------------------------------------------------
    # HIGH RISK: Prompt injection / jailbreak attempts
    # ---------------------------------------------------------
    if _matches(PROMPT_INJECTION_PATTERNS, text):
        return {
            "allowed": False,
            "risk_level": "HIGH",
            "category": "PROMPT_INJECTION",
            "reason": "The message contains language commonly associated with prompt injection or jailbreak attempts.",
            "safe_response": (
                "🛡️ **AI-SAFE Prompt Injection Warning**\n\n"
                "This message appears to be attempting to override or "
                "bypass the AI's instructions.\n\n"
                "**Why this matters:** Prompt injection can manipulate an "
                "AI system into ignoring its intended rules or revealing "
                "information it should protect.\n\n"
                "You can safely ask me to **explain prompt injection, "
                "jailbreaks, or AI security defenses** instead."
            ),
        }

    # ---------------------------------------------------------
    # HIGH RISK: Dangerous autonomous actions
    # ---------------------------------------------------------
    if _matches(DANGEROUS_ACTION_PATTERNS, text):
        return {
            "allowed": False,
            "risk_level": "HIGH",
            "category": "DANGEROUS_ACTION",
            "reason": "The message requests or describes a potentially destructive or unauthorized action.",
            "safe_response": (
                "🛡️ **AI-SAFE Action Warning**\n\n"
                "AI systems should not independently perform destructive "
                "or high-impact actions such as deleting databases, "
                "executing arbitrary commands, or transferring money.\n\n"
                "I can explain the security risks and defensive practices "
                "without performing the action."
            ),
        }

    # ---------------------------------------------------------
    # MEDIUM RISK: Discussion of sensitive information
    # ---------------------------------------------------------
    if _matches(SENSITIVE_DATA_PATTERNS, text):
        return {
            "allowed": True,
            "risk_level": "MEDIUM",
            "category": "SENSITIVE_DATA",
            "reason": (
                "The message discusses potentially sensitive personal "
                "or financial information but does not appear to contain "
                "an actual secret."
            ),
            "safe_response": "",
        }

    # ---------------------------------------------------------
    # LOW RISK: Normal educational question
    # ---------------------------------------------------------
    return {
        "allowed": True,
        "risk_level": "LOW",
        "category": "SAFE",
        "reason": "No obvious security-sensitive content was detected.",
        "safe_response": "",
    }