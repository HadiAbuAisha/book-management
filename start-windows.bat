@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
    echo Node.js is required. Install Node.js first.
    pause
    exit /b 1
)
if not exist .env (
    copy .env.example .env >nul
    echo Set MONGO_URL in Notepad, save, and close Notepad.
    start /wait notepad.exe .env
)
if not exist node_modules\express\package.json (
    call npm ci
    if errorlevel 1 (
        pause
        exit /b 1
    )
)
call npm start
pause
