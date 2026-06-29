"""
SQLAlchemy ORM models for the Skill Gap Analyzer.
"""

import json
from datetime import datetime

from sqlalchemy import Column, Float, Integer, String, Text, DateTime

from database import Base


class Analysis(Base):
    """Stores each resume vs job analysis result."""
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, index=True)
    resume_filename = Column(String(255), nullable=False)
    job_title = Column(String(255), nullable=False)
    job_id = Column(String(100), nullable=True)
    match_score = Column(Float, nullable=False)
    matched_skills_json = Column(Text, nullable=False, default="[]")
    missing_skills_json = Column(Text, nullable=False, default="[]")
    user_skills_json = Column(Text, nullable=False, default="[]")
    required_skills_json = Column(Text, nullable=False, default="[]")
    recommended_role = Column(String(255), nullable=True)
    next_role = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Helper properties to work with JSON fields
    @property
    def matched_skills(self):
        return json.loads(self.matched_skills_json)

    @matched_skills.setter
    def matched_skills(self, value):
        self.matched_skills_json = json.dumps(value)

    @property
    def missing_skills(self):
        return json.loads(self.missing_skills_json)

    @missing_skills.setter
    def missing_skills(self, value):
        self.missing_skills_json = json.dumps(value)

    @property
    def user_skills(self):
        return json.loads(self.user_skills_json)

    @user_skills.setter
    def user_skills(self, value):
        self.user_skills_json = json.dumps(value)

    @property
    def required_skills(self):
        return json.loads(self.required_skills_json)

    @required_skills.setter
    def required_skills(self, value):
        self.required_skills_json = json.dumps(value)

    def to_dict(self):
        return {
            "id": self.id,
            "resume_filename": self.resume_filename,
            "job_title": self.job_title,
            "job_id": self.job_id,
            "match_score": self.match_score,
            "matched_skills": self.matched_skills,
            "missing_skills": self.missing_skills,
            "user_skills": self.user_skills,
            "required_skills": self.required_skills,
            "recommended_role": self.recommended_role,
            "next_role": self.next_role,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
