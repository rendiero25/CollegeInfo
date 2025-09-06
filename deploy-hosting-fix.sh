#!/bin/bash
# Firebase hosting deployment with connectivity fixes

echo "🚀 Deploying to Firebase Hosting with connectivity fixes..."

# Ensure we're in the right directory
cd "$(dirname "$0")"

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf dist/

# Build with production optimizations
echo "🔨 Building for production..."
npm run build

# Check if build was successful
if [ ! -d "dist" ]; then
    echo "❌ Build failed - dist folder not found"
    exit 1
fi

# Deploy to Firebase Hosting
echo "📡 Deploying to Firebase Hosting..."
firebase deploy --only hosting

# Check deployment status
if [ $? -eq 0 ]; then
    echo "✅ Deployment successful!"
    echo "🌐 Your app is live at: https://college-info-943a6.web.app"
    echo ""
    echo "📝 Changes deployed:"
    echo "   • Fixed Firebase connectivity issues in hosting"
    echo "   • Added retry mechanism for authentication"
    echo "   • Enhanced error handling for offline scenarios"
    echo "   • Improved Google Sign-in reliability"
else
    echo "❌ Deployment failed"
    exit 1
fi
