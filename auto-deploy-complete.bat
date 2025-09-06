@echo off
setlocal enabledelayedexpansion

echo 🚀 COMPLETE AUTO-DEPLOY: BUILD + HOSTING + FUNCTIONS
echo ===================================================

:: Check if Firebase CLI is installed
echo [INFO] Checking Firebase CLI installation...
firebase --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Firebase CLI not found. Installing...
    npm install -g firebase-tools
    if !errorlevel! neq 0 (
        echo [ERROR] Failed to install Firebase CLI
        pause
        exit /b 1
    )
    echo [SUCCESS] Firebase CLI installed
) else (
    echo [SUCCESS] Firebase CLI is available
)

:: Check Firebase login
echo [INFO] Checking Firebase authentication...
firebase projects:list >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Not logged in. Starting login...
    firebase login
    if !errorlevel! neq 0 (
        echo [ERROR] Firebase login failed
        pause
        exit /b 1
    )
    echo [SUCCESS] Successfully logged in
) else (
    echo [SUCCESS] Already logged in to Firebase
)

:: Set project
echo [INFO] Setting Firebase project...
firebase use college-info-943a6
if %errorlevel% equ 0 (
    echo [SUCCESS] Project set to college-info-943a6
) else (
    echo [ERROR] Failed to set project
    pause
    exit /b 1
)

:: Install main dependencies
echo [INFO] Installing project dependencies...
npm install
if %errorlevel% equ 0 (
    echo [SUCCESS] Project dependencies installed
) else (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)

:: Build the project
echo [INFO] Building React project...
npm run build
if %errorlevel% equ 0 (
    echo [SUCCESS] Project built successfully! dist folder created
) else (
    echo [ERROR] Build failed
    pause
    exit /b 1
)

:: Install function dependencies
echo [INFO] Installing function dependencies...
cd functions
npm install
if %errorlevel% equ 0 (
    echo [SUCCESS] Function dependencies installed
) else (
    echo [ERROR] Failed to install function dependencies
    pause
    exit /b 1
)
cd ..

:: Deploy everything (hosting + functions)
echo [INFO] Deploying to Firebase (Hosting + Functions)...
firebase deploy
if %errorlevel% equ 0 (
    echo [SUCCESS] 🎉 Complete deployment successful!
) else (
    echo [ERROR] Deployment failed
    pause
    exit /b 1
)

:: Get hosting URL
echo [INFO] Getting hosting URL...
firebase hosting:sites:list

echo.
echo 🎯 DEPLOYMENT COMPLETE!
echo ========================
echo ✅ React app built and deployed to Firebase Hosting
echo ✅ Cloud Functions deployed and available
echo ✅ Database rules updated
echo.
echo 🌐 Your app is live at: https://college-info-943a6.web.app
echo 🔗 Firebase Console: https://console.firebase.google.com/project/college-info-943a6
echo.
echo 📋 What was deployed:
echo - Frontend: React app from dist folder
echo - Backend: Cloud Functions (deleteUser, batchDeleteUsers)
echo - Database: Firestore rules
echo.
echo 🎉 Ready for production use!

pause
