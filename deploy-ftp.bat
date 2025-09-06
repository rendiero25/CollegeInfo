@echo off

echo 🌐 DEPLOY TO TRADITIONAL HOSTING (FTP/cPanel)
echo =============================================

:: Configuration - Update these with your hosting details
set FTP_SERVER=your-hosting-server.com
set FTP_USERNAME=your-username
set FTP_PASSWORD=your-password
set REMOTE_DIR=/public_html

echo 📦 Building React project...
npm run build

if %errorlevel% equ 0 (
    echo ✅ Build successful!
    
    echo 📤 Manual upload instructions:
    echo.
    echo 1. Open your FTP client (FileZilla, WinSCP, etc.)
    echo 2. Connect to: %FTP_SERVER%
    echo 3. Username: %FTP_USERNAME%
    echo 4. Navigate to: %REMOTE_DIR%
    echo 5. Upload ALL files from 'dist' folder
    echo 6. Your site will be live!
    echo.
    echo 🗂️  Files to upload from: %CD%\dist
    echo.
    
    :: Option: Use PowerShell for FTP (if available)
    echo 🤖 Auto-upload option:
    echo Run: powershell -ExecutionPolicy Bypass -File upload-ftp.ps1
    
) else (
    echo ❌ Build failed
)

pause
