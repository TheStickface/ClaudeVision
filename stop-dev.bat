@echo off
cd /d "%~dp0"
echo Stopping ClaudeVision...

taskkill /IM electron.exe /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq ClaudeVision-Vite" /F >nul 2>&1

for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr :27182') do (
    taskkill /PID %%a /F >nul 2>&1
)

echo Done.
timeout /t 2 /nobreak >nul
