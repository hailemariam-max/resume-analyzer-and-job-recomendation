"""Resume upload, analysis and retrieval endpoints."""
import logging
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import Resume, User
from ..schemas import ResumeOut
from ..security import get_current_user
from ..services.analyzer import analyze_resume
from ..services.parser import SUPPORTED_EXTENSIONS, UnsupportedFileError, extract_text

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/resumes", tags=["resumes"])


@router.post("/upload", response_model=ResumeOut, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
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
        raw_text=text,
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


@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resume(resume_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    resume = db.get(Resume, resume_id)
    if not resume or resume.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")
    db.delete(resume)
    db.commit()
    return None
