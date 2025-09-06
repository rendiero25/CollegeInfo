@echo off

echo 🟦 DEPLOY TO DIGITALOCEAN SPACES
echo =================================

:: Install s3cmd if not exists (compatible with DO Spaces)
s3cmd --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing s3cmd...
    pip install s3cmd
    echo Please configure s3cmd: s3cmd --configure
    echo Use DigitalOcean Spaces endpoint: https://nyc3.digitaloceanspaces.com
    pause
    exit /b 1
)

:: Configuration - Update with your details
set SPACE_NAME=your-space-name
set REGION=nyc3
set DO_ENDPOINT=https://%REGION%.digitaloceanspaces.com

echo 📦 Building React project...
npm run build

if %errorlevel% equ 0 (
    echo ✅ Build successful!
    
    echo 📤 Uploading to DigitalOcean Spaces...
    s3cmd sync dist/ s3://%SPACE_NAME%/ --host=%DO_ENDPOINT% --host-bucket=%SPACE_NAME%.%REGION%.digitaloceanspaces.com --delete-removed --acl-public
    
    if %errorlevel% equ 0 (
        echo ✅ Upload successful!
        echo 🌐 Your site is live at: https://%SPACE_NAME%.%REGION%.digitaloceanspaces.com/index.html
        echo 🌐 Or with CDN: https://%SPACE_NAME%.%REGION%.cdn.digitaloceanspaces.com/index.html
    ) else (
        echo ❌ Upload failed. Please check DigitalOcean credentials.
    )
else (
    echo ❌ Build failed
)

pause
