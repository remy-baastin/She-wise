# WISE: skills to income for women working from home

WISE helps a woman with a skill (tailoring, cooking, teaching, handicrafts…) and a few free hours a day plan a small home business. She fills in a short profile and gets:

- a business-readiness score, a risk level and a health score
- a step-by-step business guide with realistic daily and monthly income and expense ranges
- Indian government schemes matched to her profile (Mudra, Stand-Up India, state schemes…), with an eligibility match, a comparison view, saved schemes, an application tracker and a PDF summary
- an AI mentor chat (Google Gemini)
- an interface in English, Hindi, Tamil, Telugu and Punjabi
- **WISE Market**: a marketplace where she sells, wins bulk orders and meets investors (below)

Built for the Code Sangram hackathon.

## WISE Market

An end-to-end marketplace for women-led home businesses, at `/market`:

| Who | What they can do |
|---|---|
| **Buyers** | browse and search, get personalised recommendations, cart → checkout → pay, track each maker's part of the order |
| **Buyers with bulk / custom needs** | post a request ("200 cloth bags with our logo in 3 weeks"), see the best-matched makers with reasons, receive quotes, accept one |
| **Makers (producers)** | publish products, accept → ship → deliver orders, see matched buyer requests and send quotes, see payouts and investment readiness |
| **Investors / lenders** | see businesses that fit their mandate, request introductions; makers can request introductions too |

![Shop with personalised recommendations](docs/market-shop.jpg)

**Payments.** Razorpay Standard Checkout when `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` are set (use `rzp_test_` keys for demos): the server creates the Razorpay order and verifies the HMAC signature before marking it paid. Without keys a built-in demo gateway simulates the payment. Money is split per maker into a payout ledger, a 5% platform fee is deducted, and each payout is held until that maker marks her part delivered.

**Matching (`backend/marketplace/matching.py`).** Every match comes with its reasons and a per-signal breakdown:

| Direction | Signals |
|---|---|
| Products → customers | TF-IDF similarity between the customer's interests / saved / bought items and each product, distance, price vs. budget, popularity, maker rating. A **logistic-regression ranker** trained on view → save/cart/order logs learns the weights (test AUC 0.75 vs. 0.69 for hand-set weights on the demo data) |
| Buyer request → makers | what she makes vs. the request, capacity to deliver the quantity by the deadline, price of her closest product vs. budget, distance, rating |
| Investor → makers | sector, thesis similarity, stage, ticket size vs. funding need, geography, readiness score (revenue, rating, completed orders) |
| Similar products | cosine similarity in the same TF-IDF space |

![Bulk request matched to makers](docs/market-requests.jpg)
![Investor matches with reasons](docs/market-invest.jpg)

The ranker's coefficients and test scores are shown live on `/market/how-matching-works`, with a button to retrain on the latest activity.

![How matching works](docs/market-matching.jpg)

**Demo data.** 40 fictional women-led businesses, 116 products, 8 buyers, 6 investors/lenders and 6 bulk requests are generated on first start, plus simulated browsing sessions (flagged `synthetic`) so the ranker has data to learn from. Use the "Acting as" menu to switch between buyer, maker and investor accounts; there is no login in the demo. WISE only makes investor introductions: it never collects or moves investment money.

## Stack

| Part | Tech |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind, Framer Motion, Recharts, i18next, jsPDF |
| Backend | Flask, Google Gemini, scikit-learn models (risk, readiness, revenue, skill demand), TF-IDF + logistic-regression matching |
| Payments | Razorpay Standard Checkout (test mode) with server-side signature verification; demo gateway fallback |
| Storage | MongoDB; falls back to an in-memory store when no MongoDB is running |

## Run it locally

Backend (Python 3.12):

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env      # optional: GEMINI_API_KEY (AI mentor), RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET (test keys)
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

## Deploy

Live: **https://she-wise.pages.dev** (marketplace at `/market/`).

| Part | Where | How |
|---|---|---|
| Frontend | Cloudflare Pages | `cd frontend; $env:STATIC_EXPORT="1"; npm run build; npx wrangler pages deploy` (static export; `functions/api/[[path]].js` proxies `/api/*` to the backend) |
| API | Render free web service | `render.yaml` Blueprint; set `BACKEND_URL` in `frontend/wrangler.toml` to the Render URL |

The free Render instance sleeps after 15 minutes idle, so the first request after a pause takes about a minute.

## Layout

```
backend/
  app.py              Flask API (profile, guidance, schemes, applications, mentor)
  routes_v2.py        /api/v2 routes for the analysis modules
  modules/            skill intelligence, readiness, risk, funding, simulation, logistics, benchmarks
  ml/                 model trainers and trained models
  marketplace/        WISE Market: routes, matching engine, payments, demo seed data
  database.py         MongoDB service (in-memory fallback)
frontend/
  app/                pages: home, profile, dashboard, schemes, ai-mentor, market/*
  components/         dashboard panels, scheme list, comparison modal, mentor chat
data/                 scheme lists and synthetic training datasets
```

## Team

Built with [Vijay2k0517](https://github.com/Vijay2k0517).
