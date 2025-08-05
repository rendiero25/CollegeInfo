// 🧪 TEST FORGET PASSWORD FUNCTIONALITY
// Copy dan paste script ini di browser console (F12) untuk test forgot password

console.log('🔧 ===== FORGET PASSWORD TEST SUITE =====');

// Test 1: Check if Firebase is properly loaded
function testFirebaseLoading() {
    console.log('\n🧪 Test 1: Firebase Loading');
    
    const auth = window.firebase?.auth || window.auth;
    const config = window.firebase || false;
    
    console.log('✅ Firebase Config:', !!config ? 'Loaded' : '❌ Not loaded');
    console.log('✅ Firebase Auth:', !!auth ? 'Loaded' : '❌ Not loaded');
    
    if (!auth) {
        console.error('❌ Firebase Auth not available. Check firebase/config.js');
        return false;
    }
    
    console.log('✅ Firebase ready for password reset');
    return true;
}

// Test 2: Test email validation
function testEmailValidation() {
    console.log('\n🧪 Test 2: Email Validation');
    
    const testEmails = [
        { email: 'test@example.com', valid: true },
        { email: 'invalid-email', valid: false },
        { email: '', valid: false },
        { email: 'test@', valid: false },
        { email: '@example.com', valid: false },
        { email: 'test.email@domain.co.uk', valid: true }
    ];
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    testEmails.forEach(test => {
        const result = emailRegex.test(test.email);
        const status = result === test.valid ? '✅' : '❌';
        console.log(`${status} "${test.email}" - Expected: ${test.valid}, Got: ${result}`);
    });
}

// Test 3: Test password reset email sending (requires user input)
async function testPasswordReset(email = null) {
    console.log('\n🧪 Test 3: Password Reset Email');
    
    if (!email) {
        console.log('ℹ️ Usage: testPasswordReset("your-email@example.com")');
        console.log('⚠️ Make sure to use a real email address for testing');
        return;
    }
    
    try {
        const auth = window.firebase?.auth?.() || window.auth;
        if (!auth) {
            console.error('❌ Firebase Auth not available');
            return;
        }
        
        console.log(`📧 Attempting to send password reset email to: ${email}`);
        
        // Import sendPasswordResetEmail
        const { sendPasswordResetEmail } = await import('firebase/auth');
        
        await sendPasswordResetEmail(auth, email);
        
        console.log('✅ Password reset email sent successfully!');
        console.log('📬 Check your email inbox (and spam folder)');
        console.log('🔗 Click the reset link in the email to continue');
        
    } catch (error) {
        console.error('❌ Error sending password reset email:', error.code);
        
        switch (error.code) {
            case 'auth/user-not-found':
                console.log('💡 This email is not registered. Try with a registered email.');
                break;
            case 'auth/invalid-email':
                console.log('💡 Invalid email format. Check the email address.');
                break;
            case 'auth/too-many-requests':
                console.log('💡 Too many requests. Wait a few minutes and try again.');
                break;
            default:
                console.log('💡 Unexpected error. Check console for details.');
        }
    }
}

// Test 4: Test page navigation
function testNavigation() {
    console.log('\n🧪 Test 4: Page Navigation');
    
    const currentPath = window.location.pathname;
    console.log('📍 Current page:', currentPath);
    
    if (currentPath === '/forgot-password') {
        console.log('✅ On forgot password page');
        
        // Check if form elements exist
        const emailInput = document.querySelector('input[type="email"]');
        const submitButton = document.querySelector('button[type="submit"]');
        const backLink = document.querySelector('a[href="/signin"]');
        
        console.log('📝 Email input:', !!emailInput ? 'Found' : '❌ Not found');
        console.log('🔘 Submit button:', !!submitButton ? 'Found' : '❌ Not found');
        console.log('🔙 Back link:', !!backLink ? 'Found' : '❌ Not found');
        
    } else {
        console.log('ℹ️ Navigate to /forgot-password to test the page');
        console.log('🔗 Run: window.location.href = "/forgot-password"');
    }
}

// Test 5: Test responsive design
function testResponsiveDesign() {
    console.log('\n🧪 Test 5: Responsive Design');
    
    const viewport = {
        width: window.innerWidth,
        height: window.innerHeight
    };
    
    console.log(`📱 Viewport: ${viewport.width}x${viewport.height}`);
    
    if (viewport.width < 768) {
        console.log('📱 Mobile view detected');
    } else if (viewport.width < 1024) {
        console.log('📱 Tablet view detected');
    } else {
        console.log('🖥️ Desktop view detected');
    }
    
    // Check if CSS classes are applied correctly
    const container = document.querySelector('.container');
    if (container) {
        const styles = window.getComputedStyle(container);
        console.log('📦 Container max-width:', styles.maxWidth);
        console.log('📦 Container padding:', styles.padding);
    }
}

// Run all tests
function runAllTests() {
    console.log('🚀 Running all forget password tests...\n');
    
    testFirebaseLoading();
    testEmailValidation();
    testNavigation();
    testResponsiveDesign();
    
    console.log('\n✅ Basic tests completed!');
    console.log('📧 To test email sending, run: testPasswordReset("your-email@example.com")');
    console.log('⚠️ Remember to use a real email address for email testing');
}

// Expose functions to global scope
window.testForgetPassword = {
    runAllTests,
    testFirebaseLoading,
    testEmailValidation,
    testPasswordReset,
    testNavigation,
    testResponsiveDesign
};

console.log('🔧 Forget Password Test Suite loaded!');
console.log('📋 Available commands:');
console.log('  - testForgetPassword.runAllTests() - Run basic tests');
console.log('  - testForgetPassword.testPasswordReset("email@example.com") - Test email sending');
console.log('  - testForgetPassword.testNavigation() - Test page elements');
console.log('  - testForgetPassword.testResponsiveDesign() - Test responsive behavior');

// Auto-run basic tests if on forgot password page
if (window.location.pathname === '/forgot-password') {
    console.log('🎯 Detected forgot password page, running basic tests...');
    setTimeout(runAllTests, 1000);
}
