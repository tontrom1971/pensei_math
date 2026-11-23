@echo off
set "PATH=C:\Users\tony\AppData\Local\Programs\nodejs;%PATH%"
cd /d "C:\pensei_math"
echo ===============================================================
echo   Pensei Math - PWA and Cognitive Diagnostic Platform
echo ===============================================================

echo Starting Pensei Math Backend Server (Port 3001)...
start "Pensei Math API Server" /b "C:\Users\tony\AppData\Local\Programs\nodejs\node.exe" server/server.js

echo Starting Pensei Math Frontend Vite Server (Port 5173 with --host)...
call npm run dev -- --host
pause
