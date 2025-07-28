// Deploy Firebase Rules Script
// Run this in terminal: node deploy-firebase-rules.js

const fs = require('fs');
const { execSync } = require('child_process');

console.log('🔥 FIREBASE RULES DEPLOYMENT SCRIPT');
console.log('='.repeat(50));

try {
    // Check if firebase CLI is installed
    console.log('🔍 Checking Firebase CLI...');
    execSync('firebase --version', { stdio: 'inherit' });
    console.log('✅ Firebase CLI is installed');
    
    // Check if COMPLETE_FIREBASE_RULES.txt exists
    if (!fs.existsSync('COMPLETE_FIREBASE_RULES.txt')) {
        console.error('❌ COMPLETE_FIREBASE_RULES.txt not found');
        process.exit(1);
    }
    
    // Read the complete rules
    const rulesContent = fs.readFileSync('COMPLETE_FIREBASE_RULES.txt', 'utf8');
    
    // Write to firestore.rules file
    fs.writeFileSync('firestore.rules', rulesContent);
    console.log('✅ Rules copied to firestore.rules');
    
    // Deploy the rules
    console.log('🚀 Deploying Firebase rules...');
    execSync('firebase deploy --only firestore:rules', { stdio: 'inherit' });
    
    console.log('✅ Firebase rules deployed successfully!');
    console.log('💡 Rules will take 1-2 minutes to propagate globally');
    
} catch (error) {
    console.error('❌ Deployment failed:', error.message);
    
    if (error.message.includes('not logged in')) {
        console.log('\n📋 SOLUTION:');
        console.log('1. Run: firebase login');
        console.log('2. Then run this script again');
    } else if (error.message.includes('No project')) {
        console.log('\n📋 SOLUTION:');
        console.log('1. Run: firebase use --add');
        console.log('2. Select your project');
        console.log('3. Then run this script again');
    }
}
