@echo off

echo 🛡️ DEPLOY TO CYBERPANEL
echo ========================

:: Configuration - Update dengan detail server Anda
set SERVER_IP=your-server-ip
set USERNAME=your-username
set DOMAIN=your-domain.com
set CYBERPANEL_PATH=/home/cyberpanel/public_html/%DOMAIN%/public_html

echo 📦 Building React project...
npm run build

if %errorlevel% equ 0 (
    echo ✅ Build successful!
    
    echo 📤 Uploading to CyberPanel server...
    
    :: Method 1: Using SCP (secure copy)
    echo Using SCP to upload files...
    scp -r dist/* %USERNAME%@%SERVER_IP%:%CYBERPANEL_PATH%/
    
    if %errorlevel% equ 0 (
        echo ✅ Upload successful via SCP!
        echo 🌐 Your site should be live at: https://%DOMAIN%
        
        :: Set correct permissions
        echo 🔧 Setting correct permissions...
        ssh %USERNAME%@%SERVER_IP% "chmod -R 755 %CYBERPANEL_PATH% && chown -R cyberpanel:cyberpanel %CYBERPANEL_PATH%"
        
    ) else (
        echo ❌ SCP upload failed. Trying SFTP method...
        
        :: Method 2: Using SFTP batch file
        echo Creating SFTP batch commands...
        echo cd %CYBERPANEL_PATH% > sftp_commands.txt
        echo put -r dist/* >> sftp_commands.txt
        echo bye >> sftp_commands.txt
        
        sftp -b sftp_commands.txt %USERNAME%@%SERVER_IP%
        
        if %errorlevel% equ 0 (
            echo ✅ Upload successful via SFTP!
            echo 🌐 Your site should be live at: https://%DOMAIN%
        ) else (
            echo ❌ Upload failed. Please check server credentials.
        )
        
        del sftp_commands.txt
    )
else (
    echo ❌ Build failed
)

pause
