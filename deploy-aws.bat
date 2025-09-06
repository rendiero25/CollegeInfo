@echo off

echo ☁️ DEPLOY TO AWS S3 STATIC HOSTING
echo ==================================

:: Install AWS CLI if not exists
aws --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing AWS CLI...
    curl "https://awscli.amazonaws.com/AWSCLIV2.msi" -o "AWSCLIV2.msi"
    msiexec /i AWSCLIV2.msi /quiet
    echo Please restart terminal and configure AWS: aws configure
    pause
    exit /b 1
)

:: Configuration - Update with your S3 bucket
set S3_BUCKET=your-bucket-name
set AWS_REGION=us-east-1

echo 📦 Building React project...
npm run build

if %errorlevel% equ 0 (
    echo ✅ Build successful!
    
    echo 📤 Uploading to S3...
    aws s3 sync dist/ s3://%S3_BUCKET% --delete
    
    if %errorlevel% equ 0 (
        echo ✅ Upload successful!
        echo 🌐 Your site is live at: http://%S3_BUCKET%.s3-website-%AWS_REGION%.amazonaws.com
        
        echo 🔧 Setting up static website hosting...
        aws s3 website s3://%S3_BUCKET% --index-document index.html --error-document index.html
        
    ) else (
        echo ❌ Upload failed. Please check AWS credentials.
    )
else (
    echo ❌ Build failed
)

pause
