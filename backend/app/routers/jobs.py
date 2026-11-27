"""Job CRUD (admin), recommendations and saved jobs (candidate)."""
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Job, Resume, SavedJob, User
from ..schemas import JobCreate, JobOut, Recommendation
from ..security import get_current_user, require_admin
from ..services.recommender import JobLike, recommend
from ..services.skills import normalize

router = APIRouter(prefix="/api/jobs", tags=["jobs"])


@router.post("", response_model=JobOut, status_code=status.HTTP_201_CREATED)
def create_job(payload: JobCreate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    data = payload.model_dump()
    data["required_skills"] = sorted({normalize(s) for s in data["required_skills"] if s.strip()})
    data["created_at"] = datetime.now(timezone.utc)
    job = Job(**data)
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


@router.put("/{job_id}", response_model=JobOut)
def update_job(
    job_id: int,
    payload: JobCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    data = payload.model_dump()
    data["required_skills"] = sorted({normalize(skill) for skill in data["required_skills"] if skill.strip()})
    for field, value in data.items():
        setattr(job, field, value)

    db.commit()
    db.refresh(job)
    return job


@router.get("", response_model=list[JobOut])
def list_jobs(
    q: str | None = Query(None, description="search title or company"),
    skip: int = 0,
    limit: int = Query(50, le=100),
    db: Session = Depends(get_db),
):
    stmt = select(Job).order_by(Job.created_at.desc())
    if q:
        like = f"%{q}%"
        stmt = stmt.where(or_(Job.title.ilike(like), Job.company.ilike(like), Job.location.ilike(like)))
    return db.scalars(stmt.offset(skip).limit(limit)).all()


@router.get("/recommendations/{resume_id}", response_model=list[Recommendation])
def get_recommendations(
    resume_id: int,
    top_n: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    resume = db.get(Resume, resume_id)
    if not resume or resume.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")
    jobs = db.scalars(select(Job)).all()
    job_like = [JobLike(j.id, j.title, j.description, j.required_skills, j.min_experience) for j in jobs]
    by_id = {j.id: j for j in jobs}
    ranked = recommend(resume.raw_text, resume.skills, resume.experience_years, job_like, top_n)
    for item in ranked:
        item["job"] = by_id[item["job"].id]
    return ranked


@router.post("/{job_id}/save", status_code=status.HTTP_201_CREATED)
def save_job(job_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    exists = db.scalar(select(SavedJob).where(SavedJob.user_id == user.id, SavedJob.job_id == job_id))
    if not exists:
        db.add(SavedJob(user_id=user.id, job_id=job_id))
        db.commit()
    return {"saved": True, "job_id": job_id}


@router.delete("/{job_id}/save", status_code=status.HTTP_200_OK)
def unsave_job(job_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    saved = db.scalar(select(SavedJob).where(SavedJob.user_id == user.id, SavedJob.job_id == job_id))
    if saved:
        db.delete(saved)
        db.commit()
    return {"saved": False, "job_id": job_id}


@router.get("/saved/me", response_model=list[JobOut])
def my_saved_jobs(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    stmt = (
        select(Job)
        .join(SavedJob, SavedJob.job_id == Job.id)
        .where(SavedJob.user_id == user.id)
        .order_by(SavedJob.created_at.desc())
    )
    return db.scalars(stmt).all()


@router.get("/{job_id}", response_model=JobOut)
def get_job_detail(job_id: int, db: Session = Depends(get_db)):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    return job


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(job_id: int, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    db.delete(job)
    db.commit()
    return None
