#!/bin/bash

echo "🛡️ DEPLOY TO CYBERPANEL"
echo "========================"

# Configuration - Update dengan detail server Anda
SERVER_IP="your-server-ip"
USERNAME="your-username"
DOMAIN="your-domain.com"
CYBERPANEL_PATH="/home/cyberpanel/public_html/$DOMAIN/public_html"

echo "📦 Building React project..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    
    echo "📤 Uploading to CyberPanel server..."
    
    # Method 1: Using rsync (recommended - faster and more efficient)
    echo "Using rsync to sync files..."
    rsync -avz --delete dist/ $USERNAME@$SERVER_IP:$CYBERPANEL_PATH/
    
    if [ $? -eq 0 ]; then
        echo "✅ Upload successful via rsync!"
        echo "🌐 Your site should be live at: https://$DOMAIN"
        
        # Set correct permissions
        echo "🔧 Setting correct permissions..."
        ssh $USERNAME@$SERVER_IP "chmod -R 755 $CYBERPANEL_PATH && chown -R cyberpanel:cyberpanel $CYBERPANEL_PATH"
        
    else
        echo "❌ Rsync failed. Trying SCP method..."
        
        # Method 2: Using SCP as fallback
        scp -r dist/* $USERNAME@$SERVER_IP:$CYBERPANEL_PATH/
        
        if [ $? -eq 0 ]; then
            echo "✅ Upload successful via SCP!"
            echo "🌐 Your site should be live at: https://$DOMAIN"
        else
            echo "❌ Upload failed. Please check server credentials."
        fi
    fi
else
    echo "❌ Build failed"
fi
