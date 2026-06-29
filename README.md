# 📊 AI-Powered Skill Gap Analyzer & Career Recommendation System

> **A modern Full-Stack Career Intelligence platform** built with **FastAPI** · **React** · **SQLite** · **spaCy NLP & Regular Expressions** · **Recharts**.

Inspired by LinkedIn's career insights, this platform parses applicant resumes (PDF/DOCX/TXT), matches them against preset or custom pasted job descriptions, computes dynamic matching scores, highlights missing skills, and recommends direct learning roadmaps with Coursera/Udemy/freeCodeCamp resources.

---

## 🚀 Presentation-Ready Report
We have included a full, multi-page presentation-ready project report PDF in the root of the repository:
📄 **[AI_Skill_Gap_Analyzer_Project_Report.pdf](file:///d:/AISkillGapAnalyser/AI_Skill_Gap_Analyzer_Project_Report.pdf)**

---

## 🛠️ Quick Start

### 1. Backend Setup (Python)

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Start the API server on port 8001
uvicorn main:app --reload --port 8001
```

* Backend API runs at: `http://localhost:8001`
* Interactive API Documentation (Swagger UI): `http://localhost:8001/docs`

---

### 2. Frontend Setup (Vite + React)

```bash
cd frontend

# Install Node modules
npm install

# Start the Vite local development server
npm run dev
```

* Frontend runs at: `http://localhost:5173`

---

## 📁 Project Structure

```text
AISkillGapAnalyser/
├── backend/
│   ├── main.py           ← FastAPI app & REST endpoints
│   ├── nlp_engine.py     ← 500+ skill taxonomy & NLP extraction logic
│   ├── parser.py         ← pypdf + python-docx parser for resumes
│   ├── gap_analyzer.py   ← Skill gap comparator & score calculator
│   ├── recommender.py    ← Curated Coursera/Udemy/freeCodeCamp roadmaps
│   ├── job_templates.py  ← 8 standard job roles (Frontend, Backend, ML...)
│   ├── database.py       ← SQLAlchemy ORM database initialization
│   ├── models.py         ← SQLite history data tables
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── pages/        ← Home, Analyze, Results, Dashboard pages
│   │   ├── components/   ← Sticky blur glassmorphism Navbar
│   │   ├── App.jsx       ← React Router layout routing
│   │   └── index.css     ← Global design system (Navy + Electric Blue)
│   ├── index.html
│   ├── vite.config.js    ← Local API proxy routes (bypassing CORS)
│   └── package.json
│
├── AI_Skill_Gap_Analyzer_Project_Report.pdf  ← Presentation report document
├── .gitignore            ← Exclusion rules for node_modules, logs, and SQLite DBs
└── README.md
```

---

## ⚡ Key Platform Features

* **Drag-and-Drop Resume Parser**: Instantly extracts text and groups skills into organized tech domains (Languages, Cloud/DevOps, Testing, Databases, Frontend, Backend, AI/ML, etc.).
* **8 Preloaded Job Templates**: Preset required skill profiles for popular software engineering tracks.
* **Custom "Paste JD" Matcher**: Allows copying raw job text. The system automatically pulls required skills, displays them as visual interactive chips, and lets users add custom requirements or remove matches before running analysis.
* **Interactive Data Visualization**: Shows radar profiles matching user skills vs. job targets, score comparisons, and progress trackers using **Recharts**.
* **SQL Database History**: Saves past uploads, match scores, and dates inside SQLite with a dashboard logger.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **POST** | `/api/upload-resume` | Receives PDF/DOCX, returns extracted text & skills |
| **POST** | `/api/analyze` | Compares profile vs. JD, returns gap analysis & roadmap |
| **GET** | `/api/jobs` | Fetches preloaded template roles |
| **GET** | `/api/history` | Fetches SQLite saved analyses history |
| **DELETE**| `/api/history/{id}` | Deletes custom record from SQLite |
| **GET** | `/health` | API health check |

---

## 🎨 Tech Stack Summary

* **Frontend**: React 18, Vite, Framer Motion (animations), Recharts (charts), React Hot Toast (alerts)
* **Backend**: FastAPI (Python), Uvicorn (server)
* **Database**: SQLite (SQLAlchemy ORM)
* **Text Parser**: `pypdf`, `python-docx`
* **NLP Matching**: spaCy `en_core_web_sm` / clean Regular Expression boundaries

---
*Created by Sharon Joseph. Feel free to fork and build upon this platform!*
