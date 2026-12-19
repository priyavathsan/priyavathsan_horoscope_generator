@echo off
chcp 65001 >nul
title Sri Vaishnava Jathagam Calculator

cd /d "%~dp0"

echo ================================================================
echo   Sri Vaishnava Jyothida Jathagam Calculator
echo   Traditional South Indian Vedic Jathagam Calculator
echo ================================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not on PATH.
    echo Please install Node.js from https://nodejs.org/ and try again.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [1/3] Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
)

if not exist ".next\BUILD_ID" (
    echo [2/3] Building production app ^(first-time setup^)...
    call npm run build
    if errorlevel 1 (
        echo [ERROR] Build failed.
        pause
        exit /b 1
    )
)

echo [OK] Checking for any old server on port 3000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000 " ^| findstr "LISTENING"') do call :stop_old_node %%a
ping -n 2 127.0.0.1 >nul

echo [OK] Starting server at http://localhost:3000
echo [OK] Opening browser in 3 seconds...
echo      Press Ctrl+C in this window to stop the server.
echo.

start "" /b cmd /c "ping -n 4 127.0.0.1 >nul && start http://localhost:3000"

call npm run start
if errorlevel 1 (
    echo.
    echo [ERROR] Server stopped with an error.
    pause
)
exit /b 0

:stop_old_node
tasklist /FI "PID eq %1" /FI "IMAGENAME eq node.exe" 2>nul | findstr /I "node.exe" >nul
if not errorlevel 1 (
    echo [INFO] Stopping previous Node.js server PID %1 so the latest build loads...
    taskkill /F /PID %1 >nul 2>nul
)
exit /b 0
