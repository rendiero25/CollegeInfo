#!/bin/bash

echo "🚀 Firebase Cloud Functions Deployment Script"
echo "============================================="

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "❌ Firebase CLI not found. Installing..."
    npm install -g firebase-tools
fi

# Navigate to functions directory
cd functions

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Go back to root
cd ..

# Login to Firebase (if not already logged in)
echo "🔐 Checking Firebase authentication..."
firebase projects:list > /dev/null 2>&1
if [ $? -ne 0 ]; then
    echo "📝 Please login to Firebase..."
    firebase login
fi

# Set project
echo "🎯 Setting Firebase project..."
firebase use college-info-943a6

# Deploy functions
echo "🚀 Deploying Cloud Functions..."
firebase deploy --only functions

echo ""
echo "✅ Deployment completed!"
echo ""
echo "📋 Next steps:"
echo "1. Test the delete function in ManageUsers"
echo "2. Check logs: firebase functions:log"
echo "3. Monitor usage in Firebase Console"
echo ""
echo "🔗 Functions URL: https://console.firebase.google.com/project/college-info-943a6/functions"
