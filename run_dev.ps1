# PowerShell script to run Backend and Frontend concurrently or in separate windows
param(
    [switch]$SeparateWindows
)

$RootDir = $PSScriptRoot
$PythonExe = Join-Path $RootDir ".venv\Scripts\python.exe"
if (-not (Test-Path $PythonExe)) {
    $PythonExe = "python"
}

Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "  TalentPulse Resume Analyzer & Job Recommendation" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "Backend API:  http://localhost:8000 (Docs: http://localhost:8000/docs)" -ForegroundColor Yellow
Write-Host "Frontend App: http://localhost:5173" -ForegroundColor Green
Write-Host ""

if ($SeparateWindows) {
    Start-Process wt.exe -ArgumentList "new-tab -p `"PowerShell`" -d `"$RootDir\backend`" `"$PythonExe`" -m uvicorn app.main:app --reload --port 8000 ; new-tab -p `"PowerShell`" -d `"$RootDir\frontend`" npm run dev" -ErrorAction SilentlyContinue
    if (-not $?) {
        Start-Process cmd.exe -ArgumentList "/k cd /d `"$RootDir\backend`" && `"$PythonExe`" -m uvicorn app.main:app --reload --port 8000"
        Start-Process cmd.exe -ArgumentList "/k cd /d `"$RootDir\frontend`" && npm run dev"
    }
} else {
    npx --yes concurrently -n "BACKEND,FRONTEND" -c "cyan,magenta" `
        "cd `"$RootDir\backend`" && `"$PythonExe`" -m uvicorn app.main:app --reload --port 8000" `
        "cd `"$RootDir\frontend`" && npm run dev"
}
