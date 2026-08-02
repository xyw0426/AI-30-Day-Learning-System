@echo off
setlocal
cd /d %~dp0
where py >nul 2>nul
if errorlevel 1 (
  echo Python Launcher not found. Please install 64-bit Python 3.11 from https://www.python.org/downloads/
  pause
  exit /b 1
)
py -3.11 --version >nul 2>nul
if errorlevel 1 (
  echo Python 3.11 is required for the pinned AI libraries. Install it from https://www.python.org/downloads/release/python-3119/
  echo During installation, select "Add python.exe to PATH" and "Install launcher".
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js/npm not found. Install Node.js 20 LTS from https://nodejs.org/ then reopen PowerShell.
  pause
  exit /b 1
)
if not exist .venv py -3.11 -m venv .venv
if not exist .venv\Scripts\python.exe (
  echo Virtual environment creation failed. Delete .venv and run this script again.
  pause
  exit /b 1
)
.venv\Scripts\python.exe --version >nul 2>nul
if errorlevel 1 (
  echo The existing .venv is broken or points to a removed Python installation.
  echo Run: Remove-Item -LiteralPath .venv -Recurse -Force
  echo Then run start.bat again.
  pause
  exit /b 1
)
call .venv\Scripts\activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
start "AI Learning Backend" cmd /k "uvicorn backend.app.main:app --reload --port 8000"
cd frontend
if not exist node_modules npm install
npm run dev
