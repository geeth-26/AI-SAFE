# AI-SAFE – AI Awareness & Security Tutor

> A modern full-stack cybersecurity tutor designed to teach AI safety, detect adversarial attacks, and promote secure LLM development.

---

## 📁 Project Structure

```text
AI-SAFE/
├── backend/                  # Python FastAPI Backend
│   ├── .env.example          # Environment variables template
│   ├── api/                  # API route handlers & endpoints
│   │   ├── __init__.py
│   │   ├── health.py         # GET /api/health endpoint
│   │   ├── scanner.py        # POST /api/scan/text endpoint
│   │   └── tutor.py          # POST /api/tutor/chat (Gemini LLM)
│   ├── models/               # SQLAlchemy ORM models & database setup
│   │   ├── __init__.py
│   │   └── database.py       # SQLite connection & Base
│   ├── schemas/              # Pydantic request/response schemas
│   │   ├── __init__.py
│   │   ├── health.py         # HealthResponse schema
│   │   ├── scanner.py        # ScanRequest, Finding, ScanResponse schemas
│   │   └── tutor.py          # TutorChatRequest, TutorChatResponse schemas
│   ├── services/             # Core business & security tutor logic
│   │   ├── __init__.py
│   │   ├── security_scanner.py # Deterministic regex detection engine & sanitization
│   │   └── llm_service.py    # Google Gemini 3.6 Flash SDK integration
│   ├── utils/                # Configuration and helper utilities
│   │   ├── __init__.py
│   │   └── config.py         # App configuration & CORS settings
│   ├── main.py               # FastAPI entry point
│   └── requirements.txt      # Python dependencies
├── frontend/                 # React + Vite + Tailwind CSS Frontend
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   │   ├── Navbar.jsx    # Top navigation & system status badge
│   │   │   ├── StatusBadge.jsx # Backend health checker badge
│   │   │   ├── RiskGauge.jsx # SVG circular risk score gauge
│   │   │   └── tutor/        # AI Security Tutor components
│   │   │       ├── TutorChat.jsx    # Gemini-powered dynamic AI chat interface
│   │   │       ├── ProgressCard.jsx # Dynamic awareness metrics & level badge
│   │   │       ├── TopicCard.jsx    # Module cards with completion indicators
│   │   │       ├── LessonView.jsx   # 6-step guided learning experience
│   │   │       ├── ScenarioCard.jsx # Interactive decision scenario & explanation
│   │   │       └── QuizCard.jsx     # 3-question mini-quiz per topic
│   │   ├── data/
│   │   │   └── tutorContent.js # 8 structured educational cybersecurity modules
│   │   ├── pages/            # View pages
│   │   │   ├── HomePage.jsx  # Cybersecurity dashboard & API diagnostics
│   │   │   ├── ScannerPage.jsx # AI Threat & Safety Scanner UI
│   │   │   └── TutorPage.jsx # Interactive AI Security Tutor Dashboard & Lessons
│   │   ├── App.jsx           # React Router configuration
│   │   ├── main.jsx          # App root entry point
│   │   └── index.css         # Tailwind & cyber theme styles
│   ├── index.html            # HTML shell with Google Fonts
│   ├── package.json          # Node dependencies & scripts
│   ├── postcss.config.js     # PostCSS configuration
│   ├── tailwind.config.js    # Cyber dark theme configuration
│   └── vite.config.js        # Vite config with API proxy
├── .gitignore                # Git ignore rules for Python, Node, and IDEs
└── README.md                 # Project setup and running instructions
```

---

## 🛠️ Tech Stack

- **Frontend**: React (v18), Vite, Tailwind CSS (Dark Cyber Theme), React Router DOM (v6), Lucide React Icons
- **Backend**: Python 3.10+, FastAPI, Uvicorn, Pydantic v2, SQLAlchemy 2.0
- **AI & LLM**: Google Gemini API (`google-genai` Python SDK, `gemini-3.6-flash` / `gemini-2.5-flash`)
- **Client Storage**: Persistent local storage for user tutor progress and quiz accuracy

---

## 🎓 Core Feature: AI Security Tutor (with Gemini LLM)

The **AI Security Tutor** pairs dynamic conversational AI guidance with structured, scenario-driven learning modules.

### 1. Dynamic Gemini AI Chat Layer
- **Endpoint**: `POST /api/tutor/chat`
- **Model**: `gemini-3.6-flash` (configurable via `GEMINI_MODEL`)
- **Key Features**:
  - Secure backend proxy (API key is strictly kept in `backend/.env` and never leaked to frontend).
  - Specialized cybersecurity tutor system instructions.
  - Interactive suggested question chips.
  - Safe scanner-to-tutor integration (findings can be queried abstractly without sending raw credentials).
  - Graceful fallback and missing-key notice without server crashes.

### 2. 8 Structured Curriculum Modules
1. **What Should I Never Share With AI?** (Zero-trust prompt hygiene & credential protection)
2. **PII & Privacy Protection** (Personally Identifiable Information, GDPR/CCPA compliance)
3. **API Keys & Secrets Management** (Token boundaries, key rotation, exfiltration vectors)
4. **AI-Assisted Phishing & Social Engineering** (Hyper-personalized spear phishing, tone replication)
5. **Prompt Injection & Jailbreaks** (Direct/indirect injection, instruction hijacking, tool safety)
6. **AI Hallucinations & Factual Integrity** (Probabilistic generation, package hallucination / slopsquatting)
7. **Deepfakes & AI-Powered Impersonation** (Voice cloning, video deepfakes, CEO fraud defense)
8. **Confidential Documents & IP Governance** (Shadow AI, enterprise Zero Data Retention agreements)

---

## 🛡️ Core Feature: AI Safety Scanner

The **AI Safety Scanner** allows users to paste text and evaluate security risks before sharing prompts or payloads with AI models.

### Detected Categories:
- **API Keys & Tokens**: OpenAI (`sk-...`), Anthropic, Hugging Face, GitHub, AWS keys (`AKIA...`), Bearer tokens.
- **Cryptographic Keys**: RSA, EC, DSA private key blocks.
- **Passwords & Credentials**: Database passphrases, hardcoded secrets.
- **Payment Card Numbers**: Visa, MasterCard, Amex, Discover PAN numbers.
- **Government Identifiers**: US SSN (`XXX-XX-XXXX`), Aadhaar (`XXXX XXXX XXXX`).
- **Contact PII**: Personal & corporate email addresses, phone numbers.
- **Infrastructure & Connection URIs**: Postgres/Mongo/MySQL connection strings, internal IPs, localhost.
- **Confidential Keywords**: `CONFIDENTIAL`, `RESTRICTED`, `TOP SECRET`, `PROPRIETARY`.

---

## 🚀 Quickstart & Setup Guide

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher ([Download Node.js](https://nodejs.org/))
- **Python**: v3.10 or higher ([Download Python](https://www.python.org/))

---

### 2. Backend Setup (FastAPI + Gemini)

1. Open a terminal and navigate to `backend/`:
   ```bash
   cd backend
   ```

2. Create and activate a Python virtual environment:
   - **Windows (PowerShell)**:
     ```powershell
     python -m venv .venv
     .venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux**:
     ```bash
     python3 -m venv .venv
     source .venv/bin/activate
     ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Configure your Gemini API key:
   - Copy `.env.example` to `.env`:
     ```powershell
     cp .env.example .env
     ```
   - Add your Google Gemini API key in `backend/.env`:
     ```env
     GEMINI_API_KEY=AIzaSy...your_gemini_api_key_here
     GEMINI_MODEL=gemini-3.6-flash
     ```

5. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

- **Health Check**: [http://localhost:8000/api/health](http://localhost:8000/api/health)
- **Tutor Chat**: `POST http://localhost:8000/api/tutor/chat`
- **Scanner Endpoint**: `POST http://localhost:8000/api/scan/text`
- **Interactive Swagger Docs**: [http://localhost:8000/api/docs](http://localhost:8000/api/docs)

---

### 3. Frontend Setup (React + Vite)

1. Open a second terminal window and navigate to `frontend/`:
   ```bash
   cd frontend
   ```

2. Install Node dependencies and start the dev server:
   ```bash
   npm install
   npm run dev
   ```

3. Open in your browser:
   - **Dashboard**: [http://localhost:5173](http://localhost:5173)
   - **AI Threat Scanner**: [http://localhost:5173/scanner](http://localhost:5173/scanner)
   - **AI Security Tutor**: [http://localhost:5173/tutor](http://localhost:5173/tutor)
