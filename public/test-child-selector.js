// Test script untuk ChildSelector improvements
// Run di browser console untuk test functionality

console.log('🧪 ChildSelector Test Script Loaded');

// Function to test child selection
function testChildSelection() {
    console.log('🔍 Testing ChildSelector functionality...');
    
    // Check if ChildSelector component is loaded
    const childSelector = document.querySelector('[class*="child"]');
    if (!childSelector) {
        console.log('❌ ChildSelector not found on page');
        return;
    }
    
    console.log('✅ ChildSelector found');
    
    // Check for react-select dropdown
    const selectElement = document.querySelector('[class*="react-select"]');
    if (selectElement) {
        console.log('✅ React-Select dropdown found');
    } else {
        console.log('❌ React-Select dropdown not found');
    }
    
    // Check for selected child info display
    const selectedChildInfo = document.querySelector('[class*="bg-gray-50"]');
    if (selectedChildInfo) {
        console.log('✅ Selected child info display area found');
    } else {
        console.log('❌ Selected child info display area not found');
    }
}

// Function to test auth state
function testAuthState() {
    console.log('🔍 Testing auth state...');
    
    // Check if auth is available
    if (window.firebase && window.firebase.auth) {
        const currentUser = window.firebase.auth().currentUser;
        if (currentUser) {
            console.log('✅ User authenticated:', {
                uid: currentUser.uid,
                email: currentUser.email
            });
        } else {
            console.log('❌ No user authenticated');
        }
    } else {
        console.log('⚠️ Firebase auth not available in window');
    }
}

// Function to simulate child selection
function simulateChildSelection() {
    console.log('🎯 Simulating child selection...');
    
    // Look for dropdown options
    const selectInput = document.querySelector('input[class*="react-select"]');
    if (selectInput) {
        console.log('✅ Found select input');
        // Focus on input to trigger dropdown
        selectInput.focus();
        selectInput.click();
        
        setTimeout(() => {
            const options = document.querySelectorAll('[class*="option"]');
            console.log(`📝 Found ${options.length} options in dropdown`);
        }, 500);
    } else {
        console.log('❌ Select input not found');
    }
}

// Function to check console errors
function checkConsoleErrors() {
    console.log('🐛 Checking for common errors...');
    
    // Override console.error temporarily to catch errors
    const originalError = console.error;
    const errors = [];
    
    console.error = function(...args) {
        errors.push(args.join(' '));
        originalError.apply(console, args);
    };
    
    // Restore after 5 seconds
    setTimeout(() => {
        console.error = originalError;
        console.log(`📊 Captured ${errors.length} errors in 5 seconds`);
        if (errors.length > 0) {
            console.log('🔍 Recent errors:', errors);
        }
    }, 5000);
}

// Main test function
function runChildSelectorTests() {
    console.log('🚀 Running ChildSelector comprehensive tests...');
    
    testAuthState();
    testChildSelection();
    simulateChildSelection();
    checkConsoleErrors();
    
    console.log('✅ Test suite completed');
    console.log('📋 Available test functions:');
    console.log('- testChildSelection() - Test component presence');
    console.log('- testAuthState() - Test authentication');
    console.log('- simulateChildSelection() - Test dropdown interaction');
    console.log('- checkConsoleErrors() - Monitor errors for 5 seconds');
}

// Export functions to window
window.testChildSelection = testChildSelection;
window.testAuthState = testAuthState;
window.simulateChildSelection = simulateChildSelection;
window.checkConsoleErrors = checkConsoleErrors;
window.runChildSelectorTests = runChildSelectorTests;

console.log('📋 ChildSelector test functions available:');
console.log('- runChildSelectorTests() - Run all tests');
console.log('- Individual test functions available');
console.log('');
console.log('💡 Run runChildSelectorTests() to test the improved ChildSelector!');
