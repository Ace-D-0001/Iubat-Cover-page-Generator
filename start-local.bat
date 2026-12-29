@echo off
title IUBAT Cover Page - local site
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org
  echo then run this file again.
  pause
  exit /b 1
)
echo Installing packages...
call npm install
if errorlevel 1 (
  echo.
  echo Install failed. Copy the message shown here and send it to Claude.
  pause
  exit /b 1
)
echo.
echo Starting the site. Keep this window open. Press Ctrl+C to stop.
call npm run dev -- --open
pause
