@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [X] Node.js is not installed. Download it from https://nodejs.org  ^(v18+^)
  pause
  exit /b 1
)

if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo [i] Created .env from .env.example - edit it to enable Discord login.
)

if not exist "node_modules" (
  echo [i] Installing packages...
  call npm install
)

start "" http://localhost:3000
node server.js
pause
