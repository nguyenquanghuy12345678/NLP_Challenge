# Script to setup and run Frontend
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setting up React Frontend..." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Go to frontend directory
Set-Location -Path "frontend"

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies (this may take a few minutes)..." -ForegroundColor Yellow
    npm install
    Write-Host ""
    Write-Host "Dependencies installed" -ForegroundColor Green
    Write-Host ""
} else {
    Write-Host "Dependencies already installed" -ForegroundColor Green
    Write-Host ""
}

# Start React app
Write-Host "Starting React development server..." -ForegroundColor Green
Write-Host "Frontend will open at http://localhost:3000" -ForegroundColor Yellow
Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
Write-Host ""

npm start
