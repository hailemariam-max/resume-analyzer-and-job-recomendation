@echo off
title TalentPulse - Starting Services
echo ===================================================
echo   TalentPulse Resume Analyzer ^& Job Recommendation
echo   Starting Backend (FastAPI) and Frontend (Vite)
echo ===================================================
echo.

set ROOT_DIR=%~dp0

:: Check if virtual environment python exists
if exist "%ROOT_DIR%.venv\Scripts\python.exe" (
    set PYTHON_EXE="%ROOT_DIR%.venv\Scripts\python.exe"
) else (
    set PYTHON_EXE=python
)

:: Launch Backend in a separate window
start "TalentPulse Backend (FastAPI)" cmd /k "cd /d "%ROOT_DIR%backend" && %PYTHON_EXE% -m uvicorn app.main:app --reload --port 8000"

:: Launch Frontend in a separate window
start "TalentPulse Frontend (Vite)" cmd /k "cd /d "%ROOT_DIR%frontend" && npm run dev"

echo Services started in separate terminal windows!
echo - Backend API:  http://localhost:8000 (Swagger docs: http://localhost:8000/docs)
echo - Frontend UI:   http://localhost:5173
echo.
echo You can close this window now or press any key to exit.
pause
