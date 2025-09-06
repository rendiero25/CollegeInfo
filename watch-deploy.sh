#!/bin/bash

echo "🔄 DEVELOPMENT AUTO-DEPLOY WATCHER"
echo "=================================="
echo "This will watch for file changes and auto-deploy to Firebase"
echo "Press Ctrl+C to stop"
echo ""

# Install dependencies if not exists
if ! command -v nodemon &> /dev/null; then
    echo "Installing nodemon..."
    npm install -g nodemon
fi

# Function to build and deploy
build_and_deploy() {
    echo "🔨 Building project..."
    npm run build
    
    if [ $? -eq 0 ]; then
        echo "🚀 Deploying to Firebase..."
        firebase deploy --only hosting
        
        if [ $? -eq 0 ]; then
            echo "✅ Deploy successful! 🎉"
            echo "🌐 Live at: https://college-info-943a6.web.app"
        else
            echo "❌ Deploy failed"
        fi
    else
        echo "❌ Build failed"
    fi
    
    echo "⏰ Waiting for file changes..."
}

# Watch for changes and auto-deploy
nodemon --watch src --watch public --ext "js,jsx,ts,tsx,css,html,json" --exec "$(declare -f build_and_deploy); build_and_deploy"
