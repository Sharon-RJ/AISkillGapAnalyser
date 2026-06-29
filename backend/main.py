"""
FastAPI backend for AI Skill Gap Analyzer.
Provides endpoints for resume upload, analysis, job templates, and history.
"""

import logging
from contextlib import asynccontextmanager
from datetime import datetime
from typing import Optional

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import get_db, init_db
from gap_analyzer import analyze_gap
from job_templates import JOB_TEMPLATES
from models import Analysis
from nlp_engine import extract_skills, extract_skills_from_text
from parser import extract_text
from recommender import get_recommendations

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────────────────────
# App Setup
# ─────────────────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting up — initializing database...")
    init_db()
    logger.info("Database ready.")
    yield
    logger.info("Shutting down.")


app = FastAPI(
    title="AI Skill Gap Analyzer API",
    description="Analyzes resumes, detects skill gaps, and recommends learning paths.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─────────────────────────────────────────────────────────────────────────────
# Request / Response Models
# ─────────────────────────────────────────────────────────────────────────────
class AnalyzeRequest(BaseModel):
    """Payload for /api/analyze"""
    resume_filename: str
    user_skills: list[str]
    job_id: str | None = None
    job_title: str | None = None
    job_description: str | None = None
    required_skills: list[str] | None = None


class AnalyzeFromTextRequest(BaseModel):
    """Payload for /api/analyze-from-text (manual paste flow)"""
    resume_filename: str
    resume_text: str
    job_id: str | None = None
    job_title: str | None = None
    job_description: str | None = None


class ExtractSkillsRequest(BaseModel):
    """Payload for /api/extract-skills"""
    text: str


# ─────────────────────────────────────────────────────────────────────────────
# Endpoints
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}


@app.post("/api/extract-skills")
def extract_skills_endpoint(payload: ExtractSkillsRequest):
    """
    Extract skills from free-text (for real-time preview in frontend).
    """
    result = extract_skills(payload.text)
    return {
        "skills": result["skills"],
        "by_category": result["by_category"],
    }


@app.post("/api/upload-resume")
async def upload_resume(file: UploadFile = File(...)):
    """
    Upload a resume (PDF, DOCX, TXT).
    Returns extracted skills and raw text.
    """
    allowed_types = {
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/msword",
        "text/plain",
    }

    # Validate MIME type (also accept by extension if browser sends octet-stream)
    ext = (file.filename or "").split(".")[-1].lower()
    if file.content_type not in allowed_types and ext not in ("pdf", "docx", "doc", "txt"):
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{file.content_type}'. Upload PDF, DOCX, or TXT.",
        )

    try:
        contents = await file.read()
        text = extract_text(file.filename, contents)
        if not text or not text.strip():
            raise ValueError(
                "No readable text could be extracted from this PDF/file. "
                "Please ensure it is a text-based document, not a scanned image, or try copying and pasting the text instead."
            )
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Resume parsing error: {e}")
        raise HTTPException(status_code=500, detail="Failed to parse resume.")

    result = extract_skills(text)

    return {
        "filename": file.filename,
        "skills": result["skills"],
        "by_category": result["by_category"],
        "total_skills": result["total"],
        "method": result["method"],
        "raw_text_preview": text[:500] + ("..." if len(text) > 500 else ""),
    }


@app.post("/api/analyze")
def analyze(payload: AnalyzeRequest, db: Session = Depends(get_db)):
    """
    Core analysis endpoint.
    Accepts user skills + job ID or custom description.
    Returns gap analysis, match score, and learning recommendations.
    """
    # Resolve required skills
    job_template = None
    if payload.job_id and payload.job_id in JOB_TEMPLATES:
        job_template = JOB_TEMPLATES[payload.job_id]
        required_skills = payload.required_skills or job_template["required_skills"]
        job_title = job_template["title"]
    elif payload.required_skills:
        required_skills = payload.required_skills
        job_title = payload.job_title or "Custom Job"
    elif payload.job_description:
        # Extract skills from free-text description
        required_skills = extract_skills_from_text(payload.job_description)
        job_title = payload.job_title or "Custom Job"
    else:
        raise HTTPException(
            status_code=400,
            detail="Provide job_id, required_skills, or job_description.",
        )

    if not required_skills:
        raise HTTPException(status_code=422, detail="No required skills could be resolved.")

    # Gap analysis
    gap = analyze_gap(payload.user_skills, required_skills)

    # Recommendations
    recs = get_recommendations(gap["missing_skills"], payload.user_skills)

    # Determine roles
    recommended_role = (job_template or {}).get("recommended_role", recs["career"]["recommended_roles"][0] if recs["career"]["recommended_roles"] else "Junior Developer")
    next_role = (job_template or {}).get("next_role", recs["career"]["growth_path"])

    # Persist to DB
    record = Analysis(
        resume_filename=payload.resume_filename,
        job_title=job_title,
        job_id=payload.job_id,
        match_score=gap["match_score"],
        recommended_role=recommended_role,
        next_role=next_role,
    )
    record.matched_skills = gap["matched_skills"]
    record.missing_skills = gap["missing_skills"]
    record.user_skills = payload.user_skills
    record.required_skills = required_skills
    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "analysis_id": record.id,
        "resume_filename": payload.resume_filename,
        "job_title": job_title,
        "job_id": payload.job_id,
        "match_score": gap["match_score"],
        "verdict": gap["verdict"],
        "verdict_color": gap["verdict_color"],
        "matched_skills": gap["matched_skills"],
        "missing_skills": gap["missing_skills"],
        "bonus_skills": gap["bonus_skills"],
        "skills_summary": gap["skills_summary"],
        "recommended_role": recommended_role,
        "next_role": next_role,
        "recommendations": recs,
        "created_at": record.created_at.isoformat(),
    }


@app.post("/api/analyze-from-text")
def analyze_from_text(payload: AnalyzeFromTextRequest, db: Session = Depends(get_db)):
    """
    All-in-one endpoint: parses resume TEXT + job description, returns full analysis.
    """
    # Extract skills from resume text
    user_result = extract_skills(payload.resume_text)
    user_skills = user_result["skills"]

    # Resolve job
    job_template = None
    if payload.job_id and payload.job_id in JOB_TEMPLATES:
        job_template = JOB_TEMPLATES[payload.job_id]
        required_skills = job_template["required_skills"]
        job_title = job_template["title"]
    elif payload.job_description:
        required_skills = extract_skills_from_text(payload.job_description)
        job_title = payload.job_title or "Custom Job"
    else:
        raise HTTPException(status_code=400, detail="Provide job_id or job_description.")

    if not required_skills:
        raise HTTPException(status_code=422, detail="No required skills found in job description.")

    gap = analyze_gap(user_skills, required_skills)
    recs = get_recommendations(gap["missing_skills"], user_skills)

    recommended_role = (job_template or {}).get("recommended_role", "Junior Developer")
    next_role = (job_template or {}).get("next_role", "Senior Developer")

    record = Analysis(
        resume_filename=payload.resume_filename,
        job_title=job_title,
        job_id=payload.job_id,
        match_score=gap["match_score"],
        recommended_role=recommended_role,
        next_role=next_role,
    )
    record.matched_skills = gap["matched_skills"]
    record.missing_skills = gap["missing_skills"]
    record.user_skills = user_skills
    record.required_skills = required_skills
    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "analysis_id": record.id,
        "resume_filename": payload.resume_filename,
        "job_title": job_title,
        "job_id": payload.job_id,
        "user_skills": user_skills,
        "user_skills_by_category": user_result["by_category"],
        "match_score": gap["match_score"],
        "verdict": gap["verdict"],
        "verdict_color": gap["verdict_color"],
        "matched_skills": gap["matched_skills"],
        "missing_skills": gap["missing_skills"],
        "bonus_skills": gap["bonus_skills"],
        "skills_summary": gap["skills_summary"],
        "recommended_role": recommended_role,
        "next_role": next_role,
        "recommendations": recs,
        "created_at": record.created_at.isoformat(),
    }


@app.get("/api/jobs")
def get_jobs():
    """Return all preloaded job templates."""
    return {
        "jobs": list(JOB_TEMPLATES.values()),
        "total": len(JOB_TEMPLATES),
    }


@app.get("/api/jobs/{job_id}")
def get_job(job_id: str):
    """Return a single job template by ID."""
    job = JOB_TEMPLATES.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail=f"Job '{job_id}' not found.")
    return job


@app.get("/api/history")
def get_history(db: Session = Depends(get_db), limit: int = 20):
    """Return the most recent analyses from the database."""
    records = (
        db.query(Analysis)
        .order_by(Analysis.created_at.desc())
        .limit(limit)
        .all()
    )
    return {
        "history": [r.to_dict() for r in records],
        "total": len(records),
    }


@app.get("/api/history/{analysis_id}")
def get_analysis(analysis_id: int, db: Session = Depends(get_db)):
    """Return a single saved analysis by ID."""
    record = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    return record.to_dict()


@app.delete("/api/history/{analysis_id}")
def delete_analysis(analysis_id: int, db: Session = Depends(get_db)):
    """Delete a saved analysis."""
    record = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    db.delete(record)
    db.commit()
    return {"message": "Deleted successfully."}
