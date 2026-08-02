@echo off
cd /d "%~dp0"
title AI Learning Lab - Build One-Click EXE

echo ============================================
echo   Building one-click EXE with PyInstaller
echo   Output: dist\AI-Learning-Lab.zip
echo ============================================

if not exist ".venv\Scripts\python.exe" (
    echo Virtual environment missing. Please create it first.
    pause
    exit /b 1
)

if not exist "frontend_dist\index.html" (
    echo Building frontend first...
    pushd frontend
    call npm.cmd run build
    popd
    if errorlevel 1 exit /b 1
)

echo Installing PyInstaller...
call .venv\Scripts\python.exe -m pip install --upgrade pyinstaller
if errorlevel 1 (
    echo Failed to install PyInstaller.
    pause
    exit /b 1
)

echo Building EXE, this can take several minutes...
call .venv\Scripts\python.exe -m PyInstaller --clean --noconfirm ^
    --name AI-Learning-Lab ^
    --add-data "data\courses.json;data" ^
    --add-data "data\courses_phase1.json;data" ^
    --add-data "frontend_dist;frontend_dist" ^
    --hidden-import backend.app.main ^
    --hidden-import statistics ^
    --collect-all sklearn ^
    --collect-all pandas ^
    --collect-all matplotlib ^
    run_app.py
if errorlevel 1 (
    echo Build failed. See the log above.
    pause
    exit /b 1
)

echo.
echo Removing project-only files from package (docs, pastview.md)...
if exist "dist\AI-Learning-Lab\docs" rmdir /s /q "dist\AI-Learning-Lab\docs"
if exist "dist\AI-Learning-Lab\pastview.md" del /q "dist\AI-Learning-Lab\pastview.md"

echo Creating ZIP package...
powershell -NoProfile -Command "Compress-Archive -Path 'dist\AI-Learning-Lab' -DestinationPath 'dist\AI-Learning-Lab.zip' -Force"
if errorlevel 1 (
    echo ZIP creation failed, but the EXE folder exists at dist\AI-Learning-Lab.
    pause
    exit /b 1
)

echo Verifying package contents...
powershell -NoProfile -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; $z=[System.IO.Compression.ZipFile]::OpenRead((Resolve-Path 'dist\AI-Learning-Lab.zip')); $h=$z.Entries | Where-Object { $_.FullName -match '^AI-Learning-Lab\\docs\\' -or $_.Name -eq 'pastview.md' }; $z.Dispose(); if ($h) { Write-Host 'ERROR: docs or pastview.md found in zip'; exit 1 } else { Write-Host 'OK: docs/pastview.md excluded' }"
if errorlevel 1 (
    echo Package verification failed.
    pause
    exit /b 1
)

echo.
echo Build complete: dist\AI-Learning-Lab.zip
echo Unzip it, then double-click AI-Learning-Lab.exe.
pause
