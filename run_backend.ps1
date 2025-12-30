# Script to run Backend
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting Flask Backend Server..." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Activate virtual environment
& "D:\CODE_WORD\NLP_Challenge\.venv\Scripts\Activate.ps1"

# Check if model exists
if (-not (Test-Path "best_model.pt")) {
    Write-Host "Error: best_model.pt not found!" -ForegroundColor Red
    Write-Host "Please train the model first by running: python relation_classifier.py" -ForegroundColor Yellow
    exit 1
}

Write-Host "Model file found" -ForegroundColor Green
Write-Host ""

# Run Flask app
Write-Host "Starting server at http://localhost:5000" -ForegroundColor Yellow
Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
Write-Host ""

D:/CODE_WORD/NLP_Challenge/.venv/Scripts/python.exe app.py
