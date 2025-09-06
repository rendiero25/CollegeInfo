@echo off
REM Firebase hosting deployment with connectivity fixes

echo 🚀 Deploying to Firebase Hosting with connectivity fixes...

REM Clean previous builds
echo 🧹 Cleaning previous builds...
if exist dist rmdir /s /q dist

REM Build with production optimizations
echo 🔨 Building for production...
npm run build

REM Check if build was successful
if not exist dist (
    echo ❌ Build failed - dist folder not found
    exit /b 1
)

REM Deploy to Firebase Hosting
echo 📡 Deploying to Firebase Hosting...
firebase deploy --only hosting

REM Check deployment status
if %errorlevel% equ 0 (
    echo ✅ Deployment successful!
    echo 🌐 Your app is live at: https://college-info-943a6.web.app
    echo.
    echo 📝 Changes deployed:
    echo    • Fixed Firebase connectivity issues in hosting
    echo    • Added retry mechanism for authentication
    echo    • Enhanced error handling for offline scenarios
    echo    • Improved Google Sign-in reliability
) else (
    echo ❌ Deployment failed
    exit /b 1
)
