# Script to run both Backend and Frontend
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Full Stack Application Launcher" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Note: This will open 2 terminal windows:" -ForegroundColor Yellow
Write-Host "   1. Backend (Flask API) - Port 5000" -ForegroundColor White
Write-Host "   2. Frontend (React UI) - Port 3000" -ForegroundColor White
Write-Host ""

# Check if model exists
if (-not (Test-Path "best_model.pt")) {
    Write-Host "Error: best_model.pt not found!" -ForegroundColor Red
    Write-Host "Please train the model first." -ForegroundColor Yellow
    exit 1
}

Write-Host "Starting Backend..." -ForegroundColor Green
$backendCommand = "Set-Location 'D:\CODE_WORD\NLP_Challenge'; & 'D:\CODE_WORD\NLP_Challenge\.venv\Scripts\Activate.ps1'; python app.py"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendCommand

Write-Host "Waiting 8 seconds for backend to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 8

Write-Host "Starting Frontend..." -ForegroundColor Green
$frontendCommand = "Set-Location 'D:\CODE_WORD\NLP_Challenge'; & 'D:\CODE_WORD\NLP_Challenge\.venv\Scripts\Activate.ps1'; .\run_frontend.ps1"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCommand

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Application started successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Access the app at: http://localhost:3000" -ForegroundColor Yellow
Write-Host "API available at: http://localhost:5000" -ForegroundColor Yellow
Write-Host ""
Write-Host "To stop the servers, close the terminal windows." -ForegroundColor White
