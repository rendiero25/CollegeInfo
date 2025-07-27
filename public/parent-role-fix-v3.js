/**
 * Parent Role Fix Script v3 - Browser Compatible
 * Fixed import issues and permission errors
 * UPDATED: Fixed Firebase imports and auth state checking
 */

console.log('🔧 Loading Parent Role Fix v3...');

// Wait for Firebase to be available globally
function waitForFirebase() {
    return new Promise((resolve) => {
        const checkFirebase = () => {
            if (window.firebase && window.db && window.auth) {
                resolve();
            } else {
                setTimeout(checkFirebase, 100);
            }
        };
        checkFirebase();
    });
}

// Debug complete authentication flow
async function debugCompleteAuthFlow() {
    try {
        console.log('🚀 === COMPLETE AUTH FLOW DEBUG ===');
        
        // Wait for Firebase to load
        await waitForFirebase();
        
        const auth = window.auth;
        const db = window.db;
        
        if (!auth || !db) {
            console.log('❌ Firebase not loaded yet. Please wait and try again.');
            return;
        }
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ No user currently logged in');
            console.log('💡 Please login first, then run this function');
            return;
        }
        
        console.log('👤 Current User Info:');
        console.log('  - UID:', currentUser.uid);
        console.log('  - Email:', currentUser.email);
        console.log('  - Email Verified:', currentUser.emailVerified);
        console.log('  - Current URL:', window.location.pathname);
        
        // Check if we have Firebase functions available
        if (!window.firebase || !window.firebase.firestore) {
            console.log('❌ Firebase Firestore not available');
            console.log('🔧 Attempting manual role check...');
            
            // Manual role check for debugging
            console.log('\n🔍 Manual Authentication State Check:');
            console.log('✅ User is authenticated in Firebase Auth');
            
            if (window.location.pathname.includes('dashboard-student')) {
                console.log('❌ Currently on STUDENT dashboard');
                console.log('🔧 If this user should be a parent, run: forceRedirectToParentDashboard()');
            } else if (window.location.pathname.includes('dashboard-parent')) {
                console.log('✅ Currently on PARENT dashboard - looks correct!');
            } else {
                console.log('ℹ️ Not on a dashboard page currently');
            }
            
            return;
        }
        
        // Try to read user document
        console.log('\n🔍 Checking user document in Firestore...');
        
        try {
            const userDocRef = window.firebase.firestore().collection('users').doc(currentUser.uid);
            const userDoc = await userDocRef.get();
            
            if (userDoc.exists) {
                const userData = userDoc.data();
                console.log('✅ User document found in Firestore');
                console.log('📋 User data:', userData);
                console.log('🏷️ Current role:', userData.role);
                
                if (userData.role === 'parent') {
                    console.log('✅ User has PARENT role in database');
                    
                    if (window.location.pathname.includes('dashboard-student')) {
                        console.log('❌ BUG DETECTED: Parent user on student dashboard!');
                        console.log('🔄 Auto-fixing: Redirecting to parent dashboard...');
                        setTimeout(() => {
                            window.location.href = '/dashboard-parent';
                        }, 2000);
                    } else if (window.location.pathname.includes('dashboard-parent')) {
                        console.log('✅ Correctly on parent dashboard - no issues!');
                    }
                } else {
                    console.log(`❌ User role is "${userData.role}" but should be "parent"`);
                    console.log('🔧 To fix: Run updateRoleToParent()');
                }
            } else {
                console.log('❌ User document NOT found in Firestore');
                console.log('🔧 This is likely the root cause of the issue');
                console.log('💡 To fix: Run createParentUserDocument()');
            }
        } catch (firestoreError) {
            console.log('❌ Error accessing Firestore:', firestoreError.message);
            
            if (firestoreError.code === 'permission-denied') {
                console.log('🔒 FIREBASE SECURITY RULES ISSUE DETECTED');
                console.log('');
                console.log('📋 SOLUTION:');
                console.log('1. Go to Firebase Console > Firestore Database > Rules');
                console.log('2. Update the rules to allow user access:');
                console.log('');
                console.log('match /users/{userId} {');
                console.log('  allow read, write: if request.auth != null && request.auth.uid == userId;');
                console.log('}');
                console.log('');
                console.log('3. Or run: showFirebaseRulesFix()');
            }
        }
        
    } catch (error) {
        console.error('❌ Error in debug function:', error);
    }
}

// Force redirect to parent dashboard
function forceRedirectToParentDashboard() {
    console.log('🔄 Force redirecting to parent dashboard...');
    console.log('⏱️ Redirecting in 2 seconds...');
    setTimeout(() => {
        window.location.href = '/dashboard-parent';
    }, 2000);
}

// Show Firebase rules fix
function showFirebaseRulesFix() {
    console.log('🔧 === FIREBASE SECURITY RULES FIX ===');
    console.log('');
    console.log('Copy these rules to Firebase Console > Firestore > Rules:');
    console.log('');
    console.log('rules_version = "2";');
    console.log('service cloud.firestore {');
    console.log('  match /databases/{database}/documents {');
    console.log('    match /users/{userId} {');
    console.log('      allow read, write: if request.auth != null && request.auth.uid == userId;');
    console.log('    }');
    console.log('    match /admins/{adminId} {');
    console.log('      allow read: if request.auth != null;');
    console.log('    }');
    console.log('    match /{document=**} {');
    console.log('      allow read, write: if false;');
    console.log('    }');
    console.log('  }');
    console.log('}');
    console.log('');
    console.log('🎯 This will fix permission denied errors');
}

// Quick auth state check
function quickAuthCheck() {
    const auth = window.auth;
    if (!auth) {
        console.log('❌ Firebase Auth not loaded');
        return;
    }
    
    const user = auth.currentUser;
    if (user) {
        console.log('✅ User logged in:', user.email);
        console.log('🌐 Current page:', window.location.pathname);
        
        if (window.location.pathname.includes('dashboard-student')) {
            console.log('⚠️ On student dashboard - if this should be parent, run forceRedirectToParentDashboard()');
        }
    } else {
        console.log('❌ No user logged in');
    }
}

// Manual role update (for when Firebase is accessible)
async function updateRoleToParent() {
    try {
        await waitForFirebase();
        
        const auth = window.auth;
        const currentUser = auth.currentUser;
        
        if (!currentUser) {
            console.log('❌ No user logged in');
            return;
        }
        
        if (window.firebase && window.firebase.firestore) {
            const userDocRef = window.firebase.firestore().collection('users').doc(currentUser.uid);
            
            await userDocRef.update({
                role: 'parent',
                updatedAt: new Date(),
                childrenInfo: {
                    childAge: '16-18',
                    childEducationLevel: 'high-school',
                    relationshipToChild: 'parent'
                }
            });
            
            console.log('✅ Role updated to parent');
            console.log('🔄 Refreshing page...');
            setTimeout(() => window.location.reload(), 2000);
        } else {
            console.log('❌ Firestore not available for direct update');
            console.log('💡 Please check Firebase connection and security rules');
        }
        
    } catch (error) {
        console.error('❌ Error updating role:', error);
        if (error.code === 'permission-denied') {
            console.log('🔒 Permission denied - run showFirebaseRulesFix()');
        }
    }
}

// Export functions to window
window.debugCompleteAuthFlow = debugCompleteAuthFlow;
window.forceRedirectToParentDashboard = forceRedirectToParentDashboard;
window.showFirebaseRulesFix = showFirebaseRulesFix;
window.quickAuthCheck = quickAuthCheck;
window.updateRoleToParent = updateRoleToParent;

// Auto-load message
console.log('🔧 Parent Role Fix v3 Loaded!');
console.log('');
console.log('🎯 MAIN FUNCTIONS:');
console.log('• debugCompleteAuthFlow() - Complete diagnosis & auto-fix');
console.log('• forceRedirectToParentDashboard() - Quick redirect fix');
console.log('• showFirebaseRulesFix() - Show security rules fix');
console.log('• quickAuthCheck() - Quick status check');
console.log('');
console.log('💡 START HERE: Run debugCompleteAuthFlow()');

// Auto-run quick check after 1 second
setTimeout(() => {
    console.log('\n🔍 Auto-running quick check...');
    quickAuthCheck();
}, 1000);
