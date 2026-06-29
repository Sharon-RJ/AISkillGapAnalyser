"""
Gap analysis engine: compares user skills against job requirements,
computes match score, identifies missing and bonus skills.
"""

from typing import Any


def normalize(skill: str) -> str:
    """Lowercase and strip a skill name for comparison."""
    return skill.strip().lower()


def analyze_gap(
    user_skills: list[str],
    required_skills: list[str],
) -> dict[str, Any]:
    """
    Compare user's skills against a job's required skills.

    Returns:
        matched_skills  - skills user has that are required
        missing_skills  - required skills the user lacks
        bonus_skills    - user skills not explicitly required (nice-to-have)
        match_score     - percentage (0–100)
        verdict         - text rating of the match
    """
    user_set = {normalize(s): s for s in user_skills}
    required_set = {normalize(s): s for s in required_skills}

    matched_normalized = user_set.keys() & required_set.keys()
    missing_normalized = required_set.keys() - user_set.keys()
    bonus_normalized = user_set.keys() - required_set.keys()

    matched = [required_set[s] for s in matched_normalized]
    missing = [required_set[s] for s in missing_normalized]
    bonus = [user_set[s] for s in bonus_normalized]

    if len(required_skills) == 0:
        match_score = 0.0
    else:
        match_score = round((len(matched) / len(required_skills)) * 100, 1)

    # Determine verdict
    if match_score >= 80:
        verdict = "Excellent Match"
        verdict_color = "success"
    elif match_score >= 60:
        verdict = "Good Match"
        verdict_color = "primary"
    elif match_score >= 40:
        verdict = "Partial Match"
        verdict_color = "warning"
    else:
        verdict = "Needs Work"
        verdict_color = "danger"

    return {
        "matched_skills": sorted(matched),
        "missing_skills": sorted(missing),
        "bonus_skills": sorted(bonus),
        "match_score": match_score,
        "verdict": verdict,
        "verdict_color": verdict_color,
        "skills_summary": {
            "total_required": len(required_skills),
            "total_matched": len(matched),
            "total_missing": len(missing),
            "total_bonus": len(bonus),
        },
    }
