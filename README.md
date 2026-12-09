# WISE: skills to income for women working from home

WISE helps a woman with a skill (tailoring, cooking, teaching, handicrafts…) and a few free hours a day plan a small home business. She fills in a short profile and gets:

- a business-readiness score, a risk level and a health score
- a step-by-step business guide with realistic daily and monthly income and expense ranges
- Indian government schemes matched to her profile (Mudra, Stand-Up India, state schemes…), with an eligibility match, a comparison view, saved schemes, an application tracker and a PDF summary
- an AI mentor chat (Google Gemini)
- an interface in English, Hindi, Tamil, Telugu and Punjabi

Built for the Code Sangram hackathon.

## Stack

| Part | Tech |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind, Framer Motion, Recharts, i18next, jsPDF |
| Backend | Flask, Google Gemini, scikit-learn models (risk, readiness, revenue, skill demand) |
| Storage | MongoDB; falls back to an in-memory store when no MongoDB is running |

## Run it locally

Backend (Python 3.12):

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env      # add GEMINI_API_KEY to enable the AI mentor (optional)
python app.py               # http://localhost:5000
```

Frontend:

```powershell
cd frontend
npm install
npm run dev                 # http://localhost:3000
```

Without a Gemini key, the profile, dashboard, business guide and schemes all work. The AI mentor and AI explanations then return a "not configured" message. Without MongoDB, data stays in memory until the backend restarts.

Docker: `docker-compose up` builds both services, with nginx in front.

## Layout

```
backend/
  app.py              Flask API (profile, guidance, schemes, applications, mentor)
  routes_v2.py        /api/v2 routes for the analysis modules
  modules/            skill intelligence, readiness, risk, funding, simulation, logistics, benchmarks
  ml/                 model trainers and trained models
  database.py         MongoDB service (in-memory fallback)
frontend/
  app/                pages: home, profile, dashboard, schemes, ai-mentor
  components/         dashboard panels, scheme list, comparison modal, mentor chat
data/                 scheme lists and synthetic training datasets
```

## Team

Built with [Vijay2k0517](https://github.com/Vijay2k0517).
