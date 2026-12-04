"""Resume upload, analysis and retrieval endpoints."""
import logging
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import Resume, User
from ..schemas import ResumeOut, ResumeProfileUpdate
from ..security import get_current_user
from ..services.analyzer import analyze_resume, calculate_ats_score
from ..services.parser import SUPPORTED_EXTENSIONS, UnsupportedFileError, extract_text
from ..services.skills import group_by_category, normalize

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/resumes", tags=["resumes"])


@router.post("/upload", response_model=ResumeOut, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    consent_given: bool = Form(False),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not consent_given:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Consent is required before uploading a resume")
    data = await file.read()
    if len(data) > settings.max_upload_mb * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File larger than {settings.max_upload_mb} MB",
        )
    try:
        text = extract_text(file.filename or "", data)
    except UnsupportedFileError:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Allowed file types: {sorted(SUPPORTED_EXTENSIONS)}",
        )
    except Exception as exc:
        logger.error(f"Error parsing resume {file.filename}: {exc}")
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"The file could not be read: {str(exc)}",
        )

    # Require at least 10 words (allowing concise resumes and scanned documents)
    if len(text.split()) < 10:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="No readable text found in document. Please upload a readable PDF, DOCX, or TXT resume.",
        )

    result = analyze_resume(text)
    resume = Resume(
        user_id=user.id,
        filename=file.filename or "uploaded_resume",
        file_reference=None,
        raw_text=text,
        parsed_json=result,
        consent_given=True,
        skills=result["skills"],
        education=result["education"],
        experience_years=result["experience_years"],
        ats_score=result["ats_score"],
        analysis=result,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume


@router.get("", response_model=list[ResumeOut])
def list_resumes(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    stmt = select(Resume).where(Resume.user_id == user.id).order_by(Resume.created_at.desc())
    return db.scalars(stmt).all()


@router.get("/{resume_id}", response_model=ResumeOut)
def get_resume(resume_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    resume = db.get(Resume, resume_id)
    if not resume or resume.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")
    return resume


@router.put("/{resume_id}/profile", response_model=ResumeOut)
def update_resume_profile(
    resume_id: int,
    profile: ResumeProfileUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Save user corrections to the extracted profile."""
    resume = db.get(Resume, resume_id)
    if not resume or resume.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")

    skills = sorted({normalize(skill) for skill in profile.skills if skill.strip()})
    education = [item.strip() for item in profile.education if item.strip()]
    analysis = dict(resume.analysis or {})
    analysis["skills"] = skills
    analysis["skills_by_category"] = group_by_category(skills)
    analysis["education"] = education
    analysis["experience_years"] = profile.experience_years
    ats_score, suggestions = calculate_ats_score(
        resume.raw_text,
        analysis.get("contact", {}),
        analysis.get("sections", {}),
        skills,
    )
    analysis["ats_score"] = ats_score
    analysis["suggestions"] = suggestions
    resume.skills = skills
    resume.education = education
    resume.experience_years = profile.experience_years
    resume.ats_score = ats_score
    resume.analysis = analysis
    resume.parsed_json = analysis
    db.commit()
    db.refresh(resume)
    return resume


@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resume(resume_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    resume = db.get(Resume, resume_id)
    if not resume or resume.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")
    db.delete(resume)
    db.commit()
    return None
