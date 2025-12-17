@echo off
echo ========================================
echo   SHE-AGENT - Starting Development
echo ========================================
echo.

:: Check if running in the right directory
if not exist "backend" (
    echo ERROR: Please run this script from the she-agent directory
    pause
    exit /b 1
)

:: Start Backend
echo Starting Backend Server...
start cmd /k "cd backend && python -m venv venv 2>nul && venv\Scripts\activate && pip install -r requirements.txt && python app.py"

:: Wait a moment for backend to start
timeout /t 3 /nobreak >nul

:: Start Frontend
echo Starting Frontend Server...
start cmd /k "cd frontend && npm install && npm run dev"

echo.
echo ========================================
echo   Servers Starting...
echo   Backend: http://localhost:5000
echo   Frontend: http://localhost:3000
echo ========================================
echo.
echo Press any key to open the application in browser...
pause >nul

start http://localhost:3000
