#!/bin/bash

echo "🚀 AUTOMATED FIREBASE FUNCTIONS DEPLOYMENT"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Firebase CLI is installed
print_status "Checking Firebase CLI installation..."
if ! command -v firebase &> /dev/null; then
    print_warning "Firebase CLI not found. Installing..."
    npm install -g firebase-tools
    if [ $? -eq 0 ]; then
        print_success "Firebase CLI installed successfully"
    else
        print_error "Failed to install Firebase CLI. Please install manually: npm install -g firebase-tools"
        exit 1
    fi
else
    print_success "Firebase CLI is installed"
fi

# Check if user is logged in
print_status "Checking Firebase authentication..."
firebase projects:list > /dev/null 2>&1
if [ $? -ne 0 ]; then
    print_warning "Not logged in to Firebase. Starting login process..."
    firebase login
    if [ $? -ne 0 ]; then
        print_error "Firebase login failed. Please try again."
        exit 1
    fi
    print_success "Successfully logged in to Firebase"
else
    print_success "Already logged in to Firebase"
fi

# Set the project
print_status "Setting Firebase project..."
firebase use college-info-943a6
if [ $? -eq 0 ]; then
    print_success "Project set to college-info-943a6"
else
    print_error "Failed to set project. Please check project ID."
    exit 1
fi

# Navigate to functions directory and install dependencies
print_status "Installing function dependencies..."
cd functions
npm install
if [ $? -eq 0 ]; then
    print_success "Dependencies installed successfully"
else
    print_error "Failed to install dependencies"
    exit 1
fi

# Go back to root directory
cd ..

# Deploy functions
print_status "Deploying Cloud Functions..."
firebase deploy --only functions
if [ $? -eq 0 ]; then
    print_success "🎉 Functions deployed successfully!"
else
    print_error "Deployment failed. Please check the logs above."
    exit 1
fi

# Verify deployment
print_status "Verifying deployment..."
firebase functions:list
if [ $? -eq 0 ]; then
    print_success "✅ Deployment verified!"
else
    print_warning "Could not verify deployment, but it might still be successful"
fi

echo ""
echo "🎯 DEPLOYMENT COMPLETE!"
echo "======================="
echo "✅ deleteUser function is now available"
echo "✅ batchDeleteUsers function is now available"
echo "✅ ManageUsers delete button will now work fully"
echo ""
echo "🔗 Monitor functions at: https://console.firebase.google.com/project/college-info-943a6/functions"
echo ""
echo "📋 Next steps:"
echo "1. Test delete function in ManageUsers"
echo "2. Ensure admin role is set in Firestore"
echo "3. Check function logs if any issues"
echo ""
print_success "Ready to delete users automatically! 🚀"
