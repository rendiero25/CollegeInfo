@echo off

echo 🔄 DEVELOPMENT AUTO-DEPLOY WATCHER
echo ==================================
echo This will watch for file changes and auto-deploy to Firebase
echo Press Ctrl+C to stop
echo.

:: Install nodemon if not exists
nodemon --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing nodemon...
    npm install -g nodemon
)

:: Watch for changes and auto-deploy
nodemon --watch src --watch public --ext "js,jsx,ts,tsx,css,html,json" --exec "npm run build && firebase deploy --only hosting && echo ✅ Deploy successful! 🎉 && echo 🌐 Live at: https://college-info-943a6.web.app && echo ⏰ Waiting for file changes..."
