@echo off
chcp 65001 >nul
echo ================================================
echo   Python Frontend-Backend Project - Start Script
echo ================================================
echo.

echo [1/2] Install backend dependencies...
cd /d "%~dp0backend"
pip install -r requirements.txt
if errorlevel 1 (
    echo [ERROR] Dependency installation failed
    pause
    exit /b 1
)
echo [OK] Dependencies installed
echo.

echo [2/2] Start backend server (port 8080)...
echo.
echo ================================================
echo   Server: http://localhost:8080
echo   Browser will open automatically...
echo   Press Ctrl+C to stop the server
echo ================================================
echo.
python app.py

pause
