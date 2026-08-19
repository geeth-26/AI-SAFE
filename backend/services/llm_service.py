import os
from typing import Dict, Any
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types

from utils.config import settings
from services.guardrail import check_input_safety


SYSTEM_INSTRUCTION = """You are AI-SAFE, an AI cybersecurity awareness tutor.

Teach users how to use AI safely.

Topics include:
- AI privacy
- PII
- passwords
- API keys
- secrets
- phishing
- prompt injection
- hallucinations
- deepfakes
- confidential information

Rules:
- Explain concepts clearly for students and beginners.
- Use fictional examples.
- Never ask users to provide real passwords, API keys, financial information,
  government IDs, or confidential information.
- If a user appears to provide a secret, warn them not to share it and
  recommend redaction or rotation.
- Do not provide malware, credential theft, or instructions for attacking
  real systems.
- Encourage verification of important AI-generated information.
- Keep responses practical and educational.
- Prefer short sections and bullet points.
- End with one practical security tip when appropriate.
"""


TOPIC_KEYWORDS = {
    "api keys": "API Keys & Secrets",
    "secret": "API Keys & Secrets",

    "password": "Passwords & Credentials",
    "credential": "Passwords & Credentials",

    "pii": "PII & Privacy Protection",
    "privacy": "PII & Privacy Protection",
    "gdpr": "PII & Privacy Protection",

    "phishing": "AI-Assisted Phishing",
    "social engineering": "AI-Assisted Phishing",

    "prompt injection": "Prompt Injection & Jailbreaks",
    "jailbreak": "Prompt Injection & Jailbreaks",

    "hallucination": "AI Hallucinations",
    "package": "AI Hallucinations & Dependency Poisoning",

    "deepfake": "Deepfakes & AI Scams",
    "voice clone": "Deepfakes & AI Scams",

    "confidential": "Confidential Documents & Governance",
    "shadow ai": "Confidential Documents & Governance",
}


def detect_topic(message: str) -> str:
    """Classify the user query into a primary cybersecurity topic."""

    lower_msg = message.lower()

    for keyword, topic_name in TOPIC_KEYWORDS.items():
        if keyword in lower_msg:
            return topic_name

    return "AI Safety & Security Awareness"


def get_gemini_api_key() -> str:
    """
    Dynamically load the Gemini API key from backend/.env
    or the application settings.
    """

    env_file = Path(__file__).resolve().parent.parent / ".env"

    if env_file.exists():
        load_dotenv(
            dotenv_path=env_file,
            override=False
        )

    key = (
        os.getenv("GEMINI_API_KEY", "")
        or settings.GEMINI_API_KEY
        or ""
    )

    return key.strip()


async def ask_tutor(message: str) -> Dict[str, Any]:
    """
    Send a user query to Google Gemini.

    Security:
    - User input is checked by the AI-SAFE guardrail first.
    - API keys are never returned to the frontend.
    - Missing API keys are handled gracefully.
    - Gemini model errors are handled gracefully.
    """

    api_key = get_gemini_api_key()
    topic = detect_topic(message)

    # ---------------------------------------------------------
    # 1. SECURITY GUARDRAIL
    # ---------------------------------------------------------

    safety_check = check_input_safety(message)

    if not safety_check.get("allowed", True):
        return {
            "response": safety_check.get(
                "safe_response",
                (
                    "I can't help with that request because "
                    "it may contain sensitive or unsafe content."
                ),
            ),
            "topic": topic,
            "configured": True,
            "guardrail_blocked": True,
            "risk_level": safety_check.get(
                "risk_level",
                "HIGH"
            ),
            "category": safety_check.get(
                "category",
                "UNSAFE"
            ),
        }

    # ---------------------------------------------------------
    # 2. CHECK GEMINI API KEY
    # ---------------------------------------------------------

    if not api_key or api_key in [
        "your_api_key_here",
        "YOUR_API_KEY_HERE",
    ]:
        return {
            "response": (
                "⚠️ **Gemini API key is not configured.**\n\n"
                "To enable dynamic AI responses from Google Gemini:\n\n"
                "1. Open `backend/.env`\n"
                "2. Add your Gemini API key:\n\n"
                "```env\n"
                "GEMINI_API_KEY=your_actual_gemini_api_key\n"
                "GEMINI_MODEL=gemini-3.6-flash\n"
                "```\n\n"
                "You can still explore the available "
                "AI-SAFE learning modules."
            ),
            "topic": topic,
            "configured": False,
        }

    # ---------------------------------------------------------
    # 3. INITIALIZE GEMINI
    # ---------------------------------------------------------

    try:
        client = genai.Client(
            api_key=api_key
        )

        model_name = (
            os.getenv("GEMINI_MODEL", "")
            or settings.GEMINI_MODEL
            or "gemini-3.6-flash"
        )

        # -----------------------------------------------------
        # 4. PRIMARY GEMINI REQUEST
        # -----------------------------------------------------

        try:
            response = await client.aio.models.generate_content(
                model=model_name,
                contents=message,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_INSTRUCTION,
                    temperature=0.7,
                    max_output_tokens=500,
                ),
            )

            generated_text = (
                response.text
                if response and response.text
                else "No response generated by Gemini."
            )

        # -----------------------------------------------------
        # 5. MODEL FALLBACK
        # -----------------------------------------------------

        except Exception as model_err:

            err_msg = str(model_err).lower()

            if (
                "not found" in err_msg
                or "404" in err_msg
                or "is not supported" in err_msg
            ):

                fallback_response = (
                    await client.aio.models.generate_content(
                        model="gemini-2.5-flash",
                        contents=message,
                        config=types.GenerateContentConfig(
                            system_instruction=SYSTEM_INSTRUCTION,
                            temperature=0.7,
                            max_output_tokens=500,
                        ),
                    )
                )

                generated_text = (
                    fallback_response.text
                    if (
                        fallback_response
                        and fallback_response.text
                    )
                    else "No response generated."
                )

            else:
                raise model_err

        # -----------------------------------------------------
        # 6. SUCCESS RESPONSE
        # -----------------------------------------------------

        return {
            "response": generated_text,
            "topic": topic,
            "configured": True,
        }

    # ---------------------------------------------------------
    # 7. GENERAL ERROR HANDLING
    # ---------------------------------------------------------

    except Exception as e:

        error_str = str(e)

        return {
            "response": (
                "⚠️ **Gemini Service Notice**\n\n"
                "Unable to complete the AI request.\n\n"
                f"**Details:** {error_str}\n\n"
                "Please verify your `GEMINI_API_KEY` in "
                "`backend/.env` and check your internet connection."
            ),
            "topic": topic,
            "configured": False,
        }