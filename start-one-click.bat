@echo off
cd /d "%~dp0"
title AI Learning Lab - One Click Start

echo ============================================
echo   AI Learning Lab - One Click Start
echo   URL: http://localhost:8000
echo   Close the "AI Backend" window to stop.
echo ============================================
echo.

rem Check if the backend is already running
netstat -ano | findstr ":8000" | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 (
    echo Service already running, opening browser...
    start "" http://localhost:8000
    exit /b 0
)

rem Build frontend on first launch if missing
if not exist "frontend_dist\index.html" (
    echo First launch: building frontend, please wait...
    pushd frontend
    call npm.cmd run build
    popd
    if errorlevel 1 (
        echo.
        echo Frontend build failed. Please install Node.js 20 and run npm install.
        pause
        exit /b 1
    )
)

rem Prefer the project virtual environment
set PY=.venv\Scripts\python.exe
if not exist "%PY%" set PY=python

echo Starting backend service...
start "AI Backend" /min cmd /c "%PY% -m uvicorn backend.app.main:app --port 8000"

echo Waiting for service to be ready...
for /l %%i in (1,1,40) do (
    curl -s -o nul http://localhost:8000/api/health
    if not errorlevel 1 goto ready
    timeout /t 1 /nobreak >nul
)

curl -s -o nul http://localhost:8000/api/health
if errorlevel 1 (
    echo.
    echo Backend start timed out. Check the "AI Backend" window for errors.
    pause
    exit /b 1
)

:ready
echo.
echo Startup complete, opening browser...
start "" http://localhost:8000
exit /b 0
