"""Integration tests for the REST API (uses an SQLite database)."""
import os
import pytest
from fastapi.testclient import TestClient

from app.database import Base, SessionLocal, engine
from app.main import app
from app.models import Job, User
from app.security import hash_password

client = TestClient(app)
RESUME = (
    "John Doe\njohn.doe@example.com | +251 911 234 567 | github.com/johndoe\n\n"
    "Summary\nSoftware engineer with 2 years of experience building web applications.\n\n"
    "Skills\nPython FastAPI Docker Git React PostgreSQL REST API C++\n\n"
    "Experience\nDeveloped and implemented backend services improving speed by 30%. " * 12 +
    "\n\nEducation\nBSc in Computer Science\n"
).encode("utf-8")


@pytest.fixture(autouse=True, scope="module")
def fresh_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    # Seed admin and sample job for integration tests
    db = SessionLocal()
    db.add(
        User(
            full_name="System Admin",
            email="admin@example.com",
            password_hash=hash_password("Admin12345"),
            role="admin",
        )
    )
    db.add(
        Job(
            title="Junior Python Backend Developer",
            company="TechNova",
            location="Addis Ababa",
            job_type="Full-time",
            description="Build REST APIs with FastAPI and PostgreSQL.",
            required_skills=["python", "fastapi", "postgresql"],
            min_experience=1.0,
        )
    )
    db.commit()
    db.close()

    yield
    engine.dispose()
    if os.path.exists("test.db"):
        try:
            os.remove("test.db")
        except OSError:
            pass


def auth_headers():
    client.post(
        "/api/auth/register",
        json={"full_name": "Test User", "email": "t@example.com", "password": "Password123"},
    )
    res = client.post("/api/auth/login", data={"username": "t@example.com", "password": "Password123"})
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_duplicate_registration_rejected():
    payload = {"full_name": "Dup User", "email": "dup@example.com", "password": "Password123"}
    res1 = client.post("/api/auth/register", json=payload)
    assert res1.status_code == 201
    res2 = client.post("/api/auth/register", json=payload)
    assert res2.status_code == 409


def test_wrong_password_rejected():
    headers = auth_headers()
    assert headers["Authorization"].startswith("Bearer ")
    res = client.post("/api/auth/login", data={"username": "t@example.com", "password": "wrong-pass"})
    assert res.status_code == 401


def test_upload_requires_auth():
    res = client.post("/api/resumes/upload", files={"file": ("cv.txt", RESUME)})
    assert res.status_code == 401


def test_upload_and_analyze_resume():
    res = client.post("/api/resumes/upload", files={"file": ("cv.txt", RESUME)}, headers=auth_headers())
    assert res.status_code == 201
    body = res.json()
    assert "python" in body["skills"]
    assert 0 <= body["ats_score"] <= 100
    assert body["filename"] == "cv.txt"
    assert "experience_years" in body


def test_job_creation_parses_skills_and_experience_from_description():
    login = client.post("/api/auth/login", data={"username": "admin@example.com", "password": "Admin12345"})
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
    response = client.post("/api/jobs", headers=headers, json={
        "title": "Python API Developer",
        "company": "Example Technology",
        "description": "Build Python FastAPI services with PostgreSQL. Requires 3+ years of relevant experience.",
        "required_skills": [],
    })
    assert response.status_code == 201
    assert {"python", "fastapi", "postgresql"} <= set(response.json()["required_skills"])
    assert response.json()["min_experience"] == 3


def test_unsupported_file_type():
    res = client.post("/api/resumes/upload", files={"file": ("cv.exe", b"x" * 400)}, headers=auth_headers())
    assert res.status_code == 415


def test_recommendations_and_job_save():
    headers = auth_headers()
    # Upload resume
    upload_res = client.post("/api/resumes/upload", files={"file": ("cv.txt", RESUME)}, headers=headers)
    assert upload_res.status_code == 201
    resume_id = upload_res.json()["id"]

    # Get recommendations
    rec_res = client.get(f"/api/jobs/recommendations/{resume_id}?top_n=5", headers=headers)
    assert rec_res.status_code == 200
    recs = rec_res.json()
    assert len(recs) > 0
    first_job_id = recs[0]["job"]["id"]
    assert "improvement_tips" in recs[0]
    assert "extra_skills" in recs[0]

    # Add enough labeled jobs to activate the feedback-trained ranking model.
    db = SessionLocal()
    additional_jobs = [
        Job(title="Python API Engineer", company="Company A", description="Build Python FastAPI services with PostgreSQL", required_skills=["python", "fastapi"], min_experience=1),
        Job(title="Java Platform Engineer", company="Company B", description="Develop Java Spring Boot services and Docker deployments", required_skills=["java", "spring boot"], min_experience=2),
        Job(title="Data Scientist", company="Company C", description="Analyze data using Python machine learning and pandas", required_skills=["python", "machine learning"], min_experience=2),
    ]
    db.add_all(additional_jobs)
    db.commit()
    for job in additional_jobs:
        db.refresh(job)
    labeled_jobs = [first_job_id, *[job.id for job in additional_jobs]]
    db.close()
    for job_id, relevant in zip(labeled_jobs, [True, False, True, False]):
        feedback_res = client.post(
            "/api/jobs/feedback/recommendation",
            json={"resume_id": resume_id, "job_id": job_id, "relevant": relevant},
            headers=headers,
        )
        assert feedback_res.status_code == 200
    refreshed = client.get(f"/api/jobs/recommendations/{resume_id}?top_n=5", headers=headers).json()
    assert next(item for item in refreshed if item["job"]["id"] == first_job_id)["user_feedback"] is True
    assert all(item["ranking_method"] == "learned_from_feedback" for item in refreshed)
    assert all(item["feedback_samples"] == 4 for item in refreshed)

    trends_res = client.get("/api/jobs/skill-trends")
    assert trends_res.status_code == 200
    assert any(item["skill"] == "python" for item in trends_res.json())

    # Save job
    save_res = client.post(f"/api/jobs/{first_job_id}/save", headers=headers)
    assert save_res.status_code == 201

    # Get saved jobs
    saved_res = client.get("/api/jobs/saved/me", headers=headers)
    assert saved_res.status_code == 200
    assert any(j["id"] == first_job_id for j in saved_res.json())
