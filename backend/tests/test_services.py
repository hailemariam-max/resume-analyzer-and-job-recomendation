"""Unit tests for skill extraction, analysis and recommendation."""
from app.services.analyzer import analyze_resume, estimate_experience_years, extract_contact
from app.services.recommender import JobLike, experience_fit, recommend, skill_match
from app.services.skills import extract_skills, normalize

SAMPLE = """
Abebe Kebede
abebe.kebede@example.com | +251 911 234 567 | github.com/abebek

Summary
Software engineering graduate with 2 years of experience building web applications.

Skills
Python, FastAPI, React, PostgreSQL, Docker, Git, REST API, C++, C#

Experience
Backend Developer, TechNova 2022 - 2024
- Developed REST APIs serving 5000 users and reduced response time by 40%
- Implemented CI/CD pipelines and deployed services with Docker

Education
BSc in Software Engineering, Bahir Dar University

Projects
Resume Analyzer using machine learning and NLP.
"""


def test_extract_skills_handles_special_characters():
    skills = extract_skills("Experienced in C++, C#, Node.js and React Native.")
    assert {"c++", "c#", "node.js", "react native"} <= set(skills)
    assert "react" not in skills  # 'react native' must win over 'react'


def test_aliases_are_normalised():
    assert normalize("ReactJS") == "react"
    assert normalize("Postgres") == "postgresql"


def test_extract_contact():
    contact = extract_contact(SAMPLE)
    assert contact["email"] == "abebe.kebede@example.com"
    assert contact["phone"].startswith("+251")
    assert "github.com/abebek" in contact["links"]


def test_experience_estimation_merges_ranges():
    text = "Dev 2018 - 2020. Also freelance 2019 - 2021."
    assert estimate_experience_years(text) == 3.0


def test_analyze_resume_returns_reasonable_score():
    result = analyze_resume(SAMPLE)
    assert "python" in result["skills"]
    assert result["sections"]["skills"] and result["sections"]["education"]
    assert 40 <= result["ats_score"] <= 100


def test_skill_match_and_missing():
    score, matched, missing = skill_match(["python", "docker"], ["python", "docker", "aws", "git"])
    assert score == 0.5
    assert matched == ["docker", "python"]
    assert missing == ["aws", "git"]


def test_experience_fit():
    assert experience_fit(5, 3) == 1.0
    assert experience_fit(1, 4) == 0.25
    assert experience_fit(0, 0) == 1.0


def test_recommender_ranks_relevant_job_first():
    jobs = [
        JobLike(
            1,
            "Python Backend Developer",
            "Build REST APIs with FastAPI and PostgreSQL",
            ["python", "fastapi", "postgresql"],
            1,
        ),
        JobLike(
            2,
            "Graphic Designer",
            "Create brand visuals with Photoshop and Illustrator",
            ["photoshop", "illustrator"],
            2,
        ),
    ]
    ranked = recommend(SAMPLE, ["python", "fastapi", "postgresql", "docker"], 2, jobs, top_n=2)
    assert ranked[0]["job"].id == 1
    assert ranked[0]["score"] > ranked[1]["score"]
    assert ranked[0]["missing_skills"] == []
