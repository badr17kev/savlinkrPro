@echo off
echo Starting SavLinkr...

:: Start Laravel backend
start "Backend - Laravel" cmd /k "cd /d savlinkr-backend && php artisan serve"

:: Start React frontend
start "Frontend - React" cmd /k "cd /d savlinkr && npm start"

exit