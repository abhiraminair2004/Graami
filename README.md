# 🏛️ Graami — AI-Powered Government Scheme Navigator

> **"Speak your problem. Get your entitlement."**
> आपका हक, आपकी ताकत

Graami helps every Indian citizen discover and access government schemes they are eligible for — breaking barriers of language, literacy, and awareness.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 AI Eligibility Chat | Natural conversation in 12 Indian languages |
| 🎙️ Voice Input | Browser-based voice recording (Whisper-ready) |
| 📋 Scheme Matching | Matches from 12+ central government schemes |
| 📄 PDF Checklist | Downloadable document checklist via ReportLab |
| 📸 Document Verification | GPT-4o Vision checks Aadhaar/docs for mismatches |
| 📊 Status Tracker | Applied → Review → Approved → Received |
| ❓ Rejection Explainer | Plain-language explanation of rejections |
| 🏢 Office Finder | Nearest government office with Maps link |
| 📶 Offline Mode | PWA + IndexedDB — checklist works without internet |
| 🔒 Zero Onboarding | No sign-up required — guest sessions |
| 👥 Helper Mode | NGO worker helping elderly person |
| 📈 Analytics Dashboard | Public scheme awareness data |
| 🌐 8+ Languages | Hindi, Marathi, Tamil, Telugu, Kannada, Bengali, Gujarati, English |

---

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- Python 3.11+
- Node.js 18+
- OpenAI API key (optional — app works without it using rule-based matching)

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY (optional)

pip install -r requirements.txt
python init_db.py          # Creates database and seeds schemes/stories/offices
uvicorn app.main:app --reload --port 8000
```

Backend runs at: http://localhost:8000
API docs at: http://localhost:8000/docs

### 1.5 Running Celery and Redis locally (Optional for background task alerts)
Ensure a local Redis server is running, then start the Celery worker and Beat scheduler in separate terminals:
```bash
# Terminal 1: Start Celery worker
celery -A app.tasks.celery_app worker --loglevel=info

# Terminal 2: Start Celery Beat scheduler
celery -A app.tasks.celery_app beat --loglevel=info
```

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env.local
# .env.local already points to localhost:8000

npm install
npm run dev
```

Frontend runs at: http://localhost:3000

### 3. Docker (Alternative — runs everything)
```bash
cp .env.example .env   # Add OPENAI_API_KEY
docker-compose up --build
```

---

## 🔑 Environment Variables

### Backend (.env)
| Variable | Required | Description |
|---|---|---|
| `OPENAI_API_KEY` | Optional | Enables AI chat, document verification, rejection explainer |
| `DATABASE_URL` | Auto | SQLite by default. Use PostgreSQL URL for production |
| `SECRET_KEY` | Yes | Change in production |

### Frontend (.env.local)
| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Backend API URL |

---

## 🌐 Pages

| Path | Description |
|---|---|
| `/` | Homepage — government portal style |
| `/chat` | AI eligibility conversation |
| `/schemes` | Browse all schemes with search + filter |
| `/tracker` | Application status tracker |
| `/documents` | Document verification (photo upload) |
| `/offices` | Nearest government offices |
| `/dashboard` | Public analytics dashboard |

---

## 🧠 AI Features (requires OpenAI API key)

- **Chat**: GPT-4o with structured JSON output, conversation memory, multilingual
- **Document Verification**: GPT-4o Vision extracts name/DOB/ID number from photos
- **Rejection Explainer**: GPT-4o translates bureaucratic rejection text to plain language
- **Without API key**: Rule-based keyword matching still works for eligibility

---

## 📁 Project Structure

```
graami/
├── backend/
│   ├── app/
│   │   ├── api/          # FastAPI route handlers
│   │   ├── core/         # Config, settings
│   │   ├── models/       # SQLAlchemy models, seed data
│   │   └── services/     # AI service, PDF generation
│   ├── init_db.py        # Database initialization
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── app/          # Next.js pages (App Router)
│       ├── components/   # Reusable components
│       └── lib/          # API client
└── docker-compose.yml
```

---

## 🚢 Deployment

### Backend → Railway / Render
```bash
# Set environment variables in dashboard
# Build command: pip install -r requirements.txt && python init_db.py
# Start command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

### Frontend → Vercel
```bash
vercel --prod
# Set NEXT_PUBLIC_API_URL to your backend Railway/Render URL
```

### Database → PostgreSQL (production)
```
DATABASE_URL=postgresql://user:password@host:5432/graami
```

---

## 📞 Government Helplines Referenced

| Scheme | Helpline |
|---|---|
| PM-KISAN | 155261 |
| Ayushman Bharat | 14555 |
| PM Awas Yojana | 1800-11-6446 |
| General | 1800-11-0001 |

---

*Graami is informational. For official applications, always use scheme portals.*
