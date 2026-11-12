"""FastAPI application entry point."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import Base, engine
from .routers import auth, jobs, resumes

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Resume Analyzer & Job Recommendation System",
    description="An Intelligent Web-Based System for Automated Resume Parsing, ATS Scoring and Personalized Job Matching",
    version="1.0.0",
)

origins = settings.allowed_origins
if isinstance(origins, str):
    origins = [o.strip() for o in origins.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(resumes.router)
app.include_router(jobs.router)


@app.get("/api/health", tags=["system"])
def health():
    return {"status": "ok", "app": "Resume Analyzer & Job Recommender"}
