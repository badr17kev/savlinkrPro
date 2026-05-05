@echo off
echo Starting SavLinkr...

:: Start Laravel backend with PHP 8.2
start "Laravel Backend" cmd /k "cd /d %~dp0savlinkr-backend && C:\xampp82\php\php.exe artisan serve --port=8000"

:: Wait 2 seconds for backend to boot
timeout /t 2 /nobreak >nul

:: Start React frontend
start "React Frontend" cmd /k "cd /d %~dp0savlinkr && npm start"

echo Both servers are starting...
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
