@echo off
cd /d "%~dp0"

:: Warn if running as Administrator
net session >nul 2>&1
if %ERRORLEVEL%==0 (
    echo WARNING: Running as Administrator causes cache errors in Electron.
    echo Please close this and double-click start-dev.bat normally ^(not as Admin^).
    echo.
    pause >nul
)

echo Stopping any existing ClaudeVision processes...
taskkill /IM electron.exe /F >nul 2>&1
timeout /t 3 /nobreak >nul

:: Free port 27182 if still held
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr :27182') do (
    taskkill /PID %%a /F >nul 2>&1
)
timeout /t 1 /nobreak >nul

:: Verify port is free
netstat -ano 2>nul | findstr :27182 >nul
if %ERRORLEVEL%==0 (
    echo ERROR: Port 27182 is still in use. Wait a moment and try again.
    pause
    exit /b 1
)

:: vite-plugin-electron handles launching Electron automatically
echo Starting ClaudeVision...
node_modules\.bin\vite
