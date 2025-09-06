@echo off
title Auto Deploy Dev Mode - CyberPanel

echo 🚀 AUTO DEPLOY DEV MODE - CYBERPANEL
echo =====================================
echo Starting development server with auto-deploy...
echo Changes in src/ will trigger automatic deployment
echo Press Ctrl+C to stop
echo.

:: Start concurrent processes
:: 1. Vite dev server
:: 2. File watcher for auto-deploy
start "Dev Server" cmd /c "npm run dev"
timeout /t 3 /nobreak >nul

echo 🔍 Starting file watcher...
nodemon --config nodemon-cyber.json

echo 👋 Auto-deploy stopped
