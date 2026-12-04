"""Rule-based extraction of skill and experience requirements from job text."""
import re

from .skills import extract_skills

_EXPERIENCE_RE = re.compile(
    r"(?:at least\s+)?(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:relevant\s+|professional\s+)?experience",
    re.IGNORECASE,
)


def parse_job_description(title: str, description: str) -> dict:
    """Return taxonomy skills and an explicit minimum experience estimate."""
    text = f"{title}\n{description}"
    skills = extract_skills(text)
    experience_matches = [float(match.group(1)) for match in _EXPERIENCE_RE.finditer(text)]
    return {
        "required_skills": skills,
        "min_experience": max(experience_matches, default=0.0),
    }
