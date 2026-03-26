@echo off
cd /d "%~dp0"

netstat -ano | findstr :3000 >nul
if %errorlevel% equ 0 (
    echo [Warning] Port 3000 is in use
    call stop.bat
    timeout /t 2 >nul
)

echo [Start] Starting server...
cd server
start "TikTok Panel" /min node index.js

timeout /t 3 >nul

netstat -ano | findstr :3000 >nul
if %errorlevel% equ 0 (
    echo [Success] Server started at http://localhost:3000
) else (
    echo [Failed] Server failed to start
)

pause