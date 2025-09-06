@echo off
setlocal enabledelayedexpansion

echo 🚀 AUTOMATED FIREBASE FUNCTIONS DEPLOYMENT
echo ==========================================

:: Check if Firebase CLI is installed
echo [INFO] Checking Firebase CLI installation...
firebase --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Firebase CLI not found. Installing...
    npm install -g firebase-tools
    if !errorlevel! neq 0 (
        echo [ERROR] Failed to install Firebase CLI. Please install manually: npm install -g firebase-tools
        pause
        exit /b 1
    )
    echo [SUCCESS] Firebase CLI installed successfully
) else (
    echo [SUCCESS] Firebase CLI is installed
)

:: Check if user is logged in
echo [INFO] Checking Firebase authentication...
firebase projects:list >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Not logged in to Firebase. Starting login process...
    firebase login
    if !errorlevel! neq 0 (
        echo [ERROR] Firebase login failed. Please try again.
        pause
        exit /b 1
    )
    echo [SUCCESS] Successfully logged in to Firebase
) else (
    echo [SUCCESS] Already logged in to Firebase
)

:: Set the project
echo [INFO] Setting Firebase project...
firebase use college-info-943a6
if %errorlevel% equ 0 (
    echo [SUCCESS] Project set to college-info-943a6
) else (
    echo [ERROR] Failed to set project. Please check project ID.
    pause
    exit /b 1
)

:: Navigate to functions directory and install dependencies
echo [INFO] Installing function dependencies...
cd functions
npm install
if %errorlevel% equ 0 (
    echo [SUCCESS] Dependencies installed successfully
) else (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)

:: Go back to root directory
cd ..

:: Deploy functions
echo [INFO] Deploying Cloud Functions...
firebase deploy --only functions
if %errorlevel% equ 0 (
    echo [SUCCESS] 🎉 Functions deployed successfully!
) else (
    echo [ERROR] Deployment failed. Please check the logs above.
    pause
    exit /b 1
)

:: Verify deployment
echo [INFO] Verifying deployment...
firebase functions:list
if %errorlevel% equ 0 (
    echo [SUCCESS] ✅ Deployment verified!
) else (
    echo [WARNING] Could not verify deployment, but it might still be successful
)

echo.
echo 🎯 DEPLOYMENT COMPLETE!
echo =======================
echo ✅ deleteUser function is now available
echo ✅ batchDeleteUsers function is now available
echo ✅ ManageUsers delete button will now work fully
echo.
echo 🔗 Monitor functions at: https://console.firebase.google.com/project/college-info-943a6/functions
echo.
echo 📋 Next steps:
echo 1. Test delete function in ManageUsers
echo 2. Ensure admin role is set in Firestore
echo 3. Check function logs if any issues
echo.
echo [SUCCESS] Ready to delete users automatically! 🚀

pause
