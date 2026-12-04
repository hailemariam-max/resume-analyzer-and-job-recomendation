"""Hybrid job recommendation engine (skills + TF-IDF + experience)."""
from dataclasses import dataclass
from typing import List

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from .skills import normalize

W_SKILL, W_TEXT, W_EXP = 0.55, 0.30, 0.15


@dataclass
class JobLike:
    id: int
    title: str
    description: str
    required_skills: list
    min_experience: float


def skill_match(candidate_skills: list[str], required: list[str]) -> tuple[float, list[str], list[str]]:
    """Return coverage ratio (0..1), matched canonical skills and missing canonical skills."""
    cand = {normalize(s) for s in candidate_skills}
    req = {normalize(s) for s in required}
    if not req:
        return 0.0, [], []
    matched = sorted(cand & req)
    missing = sorted(req - cand)
    return len(matched) / len(req), matched, missing


def experience_fit(candidate_years: float, required_years: float) -> float:
    """1.0 if the candidate meets the requirement, decays linearly otherwise."""
    if required_years <= 0 or candidate_years >= required_years:
        return 1.0
    return max(0.0, candidate_years / required_years)


def text_similarities(resume_text: str, jobs: List[JobLike]) -> list[float]:
    """Cosine similarity between the resume and every job description."""
    if not jobs:
        return []
    corpus = [resume_text] + [f"{j.title} {j.title} {j.description}" for j in jobs]
    vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), sublinear_tf=True, max_features=20000)
    matrix = vectorizer.fit_transform(corpus)
    return cosine_similarity(matrix[0:1], matrix[1:]).flatten().tolist()


def recommend(resume_text: str, candidate_skills: list[str], candidate_years: float,
              jobs: List[JobLike], top_n: int = 10) -> list[dict]:
    """Rank jobs using hybrid scoring."""
    sims = text_similarities(resume_text, jobs)
    results = []
    for job, sim in zip(jobs, sims):
        s_score, matched, missing = skill_match(candidate_skills, job.required_skills)
        e_score = experience_fit(candidate_years, job.min_experience)
        final = W_SKILL * s_score + W_TEXT * sim + W_EXP * e_score
        tips = []
        if missing:
            tips.append("Add relevant evidence for: " + ", ".join(missing[:5]) + ".")
        if candidate_years < job.min_experience:
            tips.append(f"Highlight projects or responsibilities that demonstrate readiness for {job.min_experience:g} years of experience.")
        if sim < 0.25:
            tips.append("Tailor your summary and experience bullets to the role's responsibilities and terminology.")
        if not tips:
            tips.append("Emphasize measurable achievements that connect your experience to this role.")
        results.append({
            "job": job,
            "score": round(final * 100, 1),
            "skill_match": round(s_score * 100, 1),
            "text_similarity": round(sim * 100, 1),
            "experience_fit": round(e_score * 100, 1),
            "matched_skills": matched,
            "missing_skills": missing,
            "extra_skills": sorted(cand for cand in {normalize(s) for s in candidate_skills} if cand not in {normalize(s) for s in job.required_skills}),
            "improvement_tips": tips,
            "user_feedback": None,
        })
    results.sort(key=lambda r: r["score"], reverse=True)
    return results[:top_n]
