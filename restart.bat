@echo off
cd /d "%~dp0"
call stop.bat >nul 2>&1
timeout /t 2 >nul
call start.bat