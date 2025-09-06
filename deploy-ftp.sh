#!/bin/bash

echo "🌐 DEPLOY TO TRADITIONAL HOSTING (FTP/cPanel)"
echo "============================================="

# Configuration - Update these with your hosting details
FTP_SERVER="your-hosting-server.com"
FTP_USERNAME="your-username"
FTP_PASSWORD="your-password"
REMOTE_DIR="/public_html"  # or /www or /htdocs

echo "📦 Building React project..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    
    echo "📤 Uploading to hosting server..."
    
    # Using lftp for FTP upload
    lftp -c "
    open ftp://$FTP_USERNAME:$FTP_PASSWORD@$FTP_SERVER
    lcd dist
    cd $REMOTE_DIR
    mirror --reverse --delete --verbose
    bye
    "
    
    if [ $? -eq 0 ]; then
        echo "✅ Upload successful!"
        echo "🌐 Your site should be live at your domain"
    else
        echo "❌ Upload failed"
    fi
else
    echo "❌ Build failed"
fi
