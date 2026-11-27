# Quantis — AI-Powered Financial Intelligence

**Understand your investments. Explore your data. Ask Quantis.**

Quantis is a full-stack financial analytics and AI-powered research platform combining portfolio management, market exploration, watchlist tracking, safe CSV dataset analysis, structured reporting, and an integrated **Quantis AI** assistant built with LangGraph.

---

## Tech Stack

- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS, Lucide Icons
- **Backend**: FastAPI, SQLAlchemy 2.0, Pydantic v2, PyJWT, bcrypt
- **Database**: SQLite (zero-setup local default) / PostgreSQL (production via Docker)
- **AI Agent (Days 5–6)**: LangGraph with controlled backend tools + optional Gemini API integration

---

## Quickstart (Local Development)

### 1. Backend (FastAPI)

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

API docs will be available at: `http://localhost:8000/docs`

### 2. Frontend (Next.js)

```powershell
cd frontend
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Running Tests

```powershell
cd backend
.\.venv\Scripts\pytest.exe
```

---

## 7-Day Build Roadmap

- [x] **Day 1**: Project structure, Quantis branding, FastAPI + SQLite + JWT auth, Next.js App Shell
- [x] **Day 2**: Portfolio, Holdings, Transactions & Watchlist CRUD + valuation math
- [ ] **Day 3**: Market Explorer & Portfolio Analytics charts
- [ ] **Day 4**: Safe CSV Data Analyst & Exportable Reports
- [ ] **Day 5**: Quantis AI (LangGraph agent, state, tool routing, conversation persistence)
- [ ] **Day 6**: Quantis AI UI, context passing, tool activity indicators & navigation actions
- [ ] **Day 7**: Full test suite, Docker deployment & complete documentation (`QUANTIS_*_GUIDE.md`)
