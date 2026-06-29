# AI-Powered Skill Gap Analyzer & Career Recommendation System

> Built with **FastAPI** · **spaCy NLP** · **React** · **SQLite** · **Recharts**

## 🚀 Quick Start

### 1. Backend Setup (Python)

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Download spaCy language model
python -m spacy download en_core_web_sm

# Start the API server
uvicorn main:app --reload --port 8000
```

Backend runs at → http://localhost:8000
API docs at → http://localhost:8000/docs

---

### 2. Frontend Setup (React)

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at → http://localhost:5173

---

## 📁 Project Structure

```
AISkillGapAnalyser/
├── backend/
│   ├── main.py           ← FastAPI app (all endpoints)
│   ├── nlp_engine.py     ← spaCy NLP + 500+ skill taxonomy
│   ├── parser.py         ← PDF/DOCX text extraction
│   ├── gap_analyzer.py   ← Skill gap + match score logic
│   ├── recommender.py    ← Learning resources + career paths
│   ├── job_templates.py  ← 8 preloaded job descriptions
│   ├── database.py       ← SQLAlchemy + SQLite config
│   ├── models.py         ← ORM models
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── pages/        ← Home, Analyze, Results, Dashboard
│   │   ├── components/   ← Navbar
│   │   ├── App.jsx       ← Router
│   │   └── index.css     ← Design system (dark navy theme)
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload-resume` | Upload PDF/DOCX, extract skills |
| POST | `/api/analyze` | Gap analysis + recommendations |
| GET | `/api/jobs` | All job templates |
| GET | `/api/history` | Past analyses |
| DELETE | `/api/history/{id}` | Delete analysis |
| GET | `/health` | Health check |

## 🧠 AI/NLP Details

- **Engine**: spaCy `en_core_web_sm` + PhraseMatcher
- **Skill Database**: 500+ skills across 12 categories
- **Fallback**: Regex-based matching if spaCy unavailable
- **Gap Score**: `(matched / required) × 100`

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Framer Motion |
| Charts | Recharts (Radar + Bar) |
| Backend | FastAPI, Python 3.10+ |
| NLP | spaCy en_core_web_sm |
| Resume Parsing | PyPDF2, python-docx |
| Database | SQLite (SQLAlchemy ORM) |

---

Made by Sharon Joseph · AI-Powered Skill Gap Analyzer
