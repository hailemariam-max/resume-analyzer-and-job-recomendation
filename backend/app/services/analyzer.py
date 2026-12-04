"""Resume analysis: contact info, sections, education, experience and ATS score."""
import re
from datetime import date

from .skills import extract_skills, group_by_category

EMAIL_RE = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
PHONE_RE = re.compile(r"(\+?\d[\d\s().-]{8,}\d)")
LINK_RE = re.compile(r"(linkedin\.com/[\w\-/]+|github\.com/[\w\-/]+)", re.IGNORECASE)

SECTION_KEYWORDS = {
    "summary": ["summary", "profile", "objective", "about me", "ማጠቃለያ", "ስለ እኔ"],
    "experience": ["experience", "employment", "work history", "internship", "የሥራ ልምድ", "የስራ ልምድ"],
    "education": ["education", "academic", "qualification", "ትምህርት", "የትምህርት ታሪክ"],
    "skills": ["skills", "technologies", "technical skills", "competencies", "ክህሎት", "ችሎታ"],
    "projects": ["projects", "personal projects", "academic projects", "ፕሮጀክቶች"],
    "certifications": ["certifications", "certificates", "courses", "training", "ሰርተፊኬቶች", "ስልጠና"],
}

DEGREE_RE = re.compile(
    r"\b(ph\.?d|doctorate|master(?:'s)?|msc|m\.sc|mba|bachelor(?:'s)?|bsc|b\.sc|"
    r"b\.eng|diploma|associate degree)\b[^\n]{0,80}",
    re.IGNORECASE,
)

ACTION_VERBS = {
    "developed", "designed", "implemented", "built", "led", "created", "optimized",
    "improved", "managed", "deployed", "automated", "analyzed", "engineered",
    "architected", "launched", "reduced", "increased", "integrated", "tested",
}

YEARS_RE = re.compile(r"(\d{1,2})\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:professional\s+)?experience", re.I)
RANGE_RE = re.compile(
    r"((?:19|20)\d{2})\s*(?:-|–|—|to)\s*((?:19|20)\d{2}|present|current|now)", re.IGNORECASE
)
METRIC_RE = re.compile(r"\b\d+(?:\.\d+)?\s*(?:%|percent|k\b|ms\b|users|clients|projects|x\b)", re.I)


def extract_contact(text: str) -> dict:
    email = EMAIL_RE.search(text)
    phone = PHONE_RE.search(text)
    return {
        "email": email.group(0) if email else None,
        "phone": phone.group(0).strip() if phone else None,
        "links": sorted(set(m.group(0) for m in LINK_RE.finditer(text))),
    }


def detect_sections(text: str) -> dict[str, bool]:
    lowered = text.lower()
    found = {}
    for section, keywords in SECTION_KEYWORDS.items():
        found[section] = any(
            re.search(rf"^\s*{re.escape(k)}(?:\b|\s|$)", lowered, re.MULTILINE) for k in keywords
        )
    return found


def extract_education(text: str) -> list[str]:
    seen, results = set(), []
    for match in DEGREE_RE.finditer(text):
        line = re.sub(r"\s+", " ", match.group(0)).strip(" ,.;-")
        if line.lower() not in seen:
            seen.add(line.lower())
            results.append(line)
    return results[:5]


def estimate_experience_years(text: str) -> float:
    """Combine explicit statements ('3 years of experience') with date ranges."""
    explicit = [int(m.group(1)) for m in YEARS_RE.finditer(text)]
    this_year = date.today().year
    spans = []
    for start, end in RANGE_RE.findall(text):
        s = int(start)
        e = this_year if end.lower() in {"present", "current", "now"} else int(end)
        if 0 <= e - s <= 40:
            spans.append((s, e))
    # merge overlapping ranges so concurrent jobs are not double counted
    spans.sort()
    merged = []
    for s, e in spans:
        if merged and s <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], e))
        else:
            merged.append((s, e))
    range_years = sum(e - s for s, e in merged)
    return float(max(explicit + [range_years] or [0.0]))


def calculate_ats_score(text: str, contact: dict, sections: dict, skills: list) -> tuple[float, list[str]]:
    """Compute 0-100 score based on 6 weighted components."""
    score = 0.0
    tips = []

    # 1. Contact info (15)
    contact_pts = 0
    if contact.get("email"):
        contact_pts += 6
    else:
        tips.append("Add a professional email address.")
    if contact.get("phone"):
        contact_pts += 5
    else:
        tips.append("Add a telephone number.")
    if contact.get("links"):
        contact_pts += 4
    else:
        tips.append("Include a link to your LinkedIn profile or GitHub.")
    score += contact_pts

    # 2. Standard sections (25)
    weights = {"summary": 3, "experience": 6, "education": 5, "skills": 5, "projects": 4, "certifications": 2}
    for sec, pts in weights.items():
        if sections.get(sec):
            score += pts
        elif sec in {"experience", "education", "skills"}:
            tips.append(f"Add a dedicated '{sec.capitalize()}' section heading.")

    # 3. Skill richness (25)
    score += min(len(skills), 15) / 15 * 25
    if len(skills) < 8:
        tips.append("List more relevant technical skills (aim for 10-15).")

    # 4. Length (10) - ideal 300-900 words
    words = len(text.split())
    if 300 <= words <= 900:
        score += 10
    elif 150 <= words < 300 or 900 < words <= 1300:
        score += 5
        tips.append("Adjust resume length to roughly one or two pages (300-900 words).")
    else:
        tips.append("Resume length is far from the recommended 300-900 words.")

    # 5. Quantified achievements (15)
    metrics = len(METRIC_RE.findall(text))
    score += min(metrics, 5) / 5 * 15
    if metrics < 3:
        tips.append("Quantify achievements (e.g. 'reduced load time by 40%').")

    # 6. Action verbs (10)
    verbs = {w for w in re.findall(r"[a-z]+", text.lower()) if w in ACTION_VERBS}
    score += min(len(verbs), 5) / 5 * 10
    if len(verbs) < 4:
        tips.append("Start bullet points with strong action verbs (developed, implemented, optimized).")

    return round(min(score, 100.0), 1), tips


def analyze_resume(text: str) -> dict:
    """Run the complete analysis pipeline and return a JSON-serialisable dict."""
    contact = extract_contact(text)
    sections = detect_sections(text)
    skills = extract_skills(text)
    education = extract_education(text)
    experience = estimate_experience_years(text)
    ats_score, suggestions = calculate_ats_score(text, contact, sections, skills)
    return {
        "contact": contact,
        "sections": sections,
        "skills": skills,
        "skills_by_category": group_by_category(skills),
        "education": education,
        "experience_years": experience,
        "word_count": len(text.split()),
        "ats_score": ats_score,
        "suggestions": suggestions,
    }
