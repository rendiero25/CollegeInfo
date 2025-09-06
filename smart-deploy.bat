@echo off
title Smart Auto Deploy - Choose Platform

echo 🚀 SMART AUTO DEPLOY DEV MODE
echo ==============================
echo Choose your deployment platform:
echo.
echo 1. 🔥 Firebase Hosting
echo 2. 🛡️ CyberPanel  
echo 3. 📦 Both Platforms
echo 4. 🎯 Custom Script
echo.
set /p choice=Enter your choice (1-4): 

if "%choice%"=="1" (
    echo Starting Firebase auto-deploy...
    call dev-auto-deploy-firebase.bat
) else if "%choice%"=="2" (
    echo Starting CyberPanel auto-deploy...
    call dev-auto-deploy-cyber.bat
) else if "%choice%"=="3" (
    echo Starting dual-platform auto-deploy...
    start "Firebase Deploy" cmd /c "dev-auto-deploy-firebase.bat"
    timeout /t 2 /nobreak >nul
    start "CyberPanel Deploy" cmd /c "dev-auto-deploy-cyber.bat"
    echo Both platforms are now watching for changes...
    pause
) else if "%choice%"=="4" (
    echo Available custom scripts:
    echo - npm run dev:cyber
    echo - npm run dev:firebase
    echo - npm run dev:auto-deploy
    pause
) else (
    echo Invalid choice. Please run again.
    pause
)

echo 👋 Goodbye!
