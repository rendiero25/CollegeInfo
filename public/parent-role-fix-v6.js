// Comprehensive authentication flow debug script
// This script will help identify exactly where the parent role redirect issue occurs

console.log('🔧 Authentication Flow Debug Script v6 Loaded');

// Complete authentication flow debugging
async function debugCompleteAuthFlow() {
    console.log('🚀 === COMPLETE AUTHENTICATION FLOW DEBUG ===');
    console.log('This will trace the entire authentication and redirect process\n');
    
    try {
        // Step 1: Check Firebase and modules
        console.log('📋 STEP 1: Firebase Module Check');
        console.log('═'.repeat(50));
        
        const { auth, db } = await import('/src/firebase/config.js');
        console.log('✅ Firebase modules imported successfully');
        console.log('Auth object:', !!auth);
        console.log('DB object:', !!db);
        
        // Step 2: Current authentication state
        console.log('\n📋 STEP 2: Current Authentication State');
        console.log('═'.repeat(50));
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ No user currently authenticated');
            console.log('💡 Please login to continue debugging');
            return;
        }
        
        console.log('✅ User authenticated:');
        console.log('  - UID:', currentUser.uid);
        console.log('  - Email:', currentUser.email);
        console.log('  - Email Verified:', currentUser.emailVerified);
        
        // Step 3: Firestore user document check
        console.log('\n📋 STEP 3: Firestore User Document');
        console.log('═'.repeat(50));
        
        const { doc, getDoc, setDoc } = await import('firebase/firestore');
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        let userData = null;
        if (!userDoc.exists()) {
            console.log('❌ User document not found in Firestore');
            console.log('🔧 This is likely the root cause of redirect issues');
            console.log('💡 Creating user document with parent role...');
            
            userData = {
                uid: currentUser.uid,
                email: currentUser.email,
                name: currentUser.displayName || 'Parent User',
                role: 'parent',
                status: 'active',
                createdAt: new Date(),
                updatedAt: new Date(),
                emailVerified: currentUser.emailVerified
            };
            
            await setDoc(userDocRef, userData);
            console.log('✅ User document created successfully');
        } else {
            userData = userDoc.data();
            console.log('✅ User document found');
        }
        
        console.log('📄 User Data:');
        console.log('  - Role:', userData.role);
        console.log('  - Name:', userData.name);
        console.log('  - Status:', userData.status);
        console.log('  - Email:', userData.email);
        
        // Step 4: Admin collection check
        console.log('\n📋 STEP 4: Admin Collection Check');
        console.log('═'.repeat(50));
        
        const adminDocRef = doc(db, 'admins', currentUser.uid);
        const adminDoc = await getDoc(adminDocRef);
        
        if (adminDoc.exists()) {
            console.log('✅ User is admin');
            console.log('📄 Admin data:', adminDoc.data());
        } else {
            console.log('ℹ️ User is not admin (normal for parent users)');
        }
        
        // Step 5: Role determination logic simulation
        console.log('\n📋 STEP 5: Role Determination Logic');
        console.log('═'.repeat(50));
        
        let finalRole;
        if (adminDoc.exists()) {
            finalRole = 'admin';
            console.log('🎯 Role determined: ADMIN (from admins collection)');
        } else if (userData && userData.role) {
            finalRole = userData.role;
            console.log('🎯 Role determined:', finalRole.toUpperCase(), '(from users collection)');
        } else {
            finalRole = 'student';
            console.log('🎯 Role determined: STUDENT (default fallback)');
        }
        
        // Step 6: Current URL and routing analysis
        console.log('\n📋 STEP 6: Current Routing State');
        console.log('═'.repeat(50));
        
        console.log('Current URL:', window.location.href);
        console.log('Pathname:', window.location.pathname);
        
        const expectedPath = finalRole === 'admin' ? '/dashboard-admin' : 
                           finalRole === 'parent' ? '/dashboard-parent' : '/dashboard-student';
        
        console.log('Expected path for role "' + finalRole + '":', expectedPath);
        
        if (window.location.pathname === expectedPath) {
            console.log('✅ User is on correct dashboard');
        } else {
            console.log('❌ USER IS ON WRONG DASHBOARD');
            console.log('🚨 THIS IS THE BUG!');
            console.log('💡 Expected:', expectedPath);
            console.log('💡 Current:', window.location.pathname);
        }
        
        // Step 7: SignIn.jsx role check simulation
        console.log('\n📋 STEP 7: SignIn.jsx Role Check Simulation');
        console.log('═'.repeat(50));
        
        console.log('Simulating SignIn.jsx checkUserRole function...');
        
        // This mimics the exact logic in SignIn.jsx
        let signInRole;
        if (adminDoc.exists()) {
            signInRole = 'admin';
            console.log('SignIn would detect: ADMIN');
        } else if (userDoc.exists()) {
            const userData = userDoc.data();
            signInRole = userData.role || 'student';
            console.log('SignIn would detect:', signInRole.toUpperCase());
        } else {
            signInRole = 'student';
            console.log('SignIn would detect: STUDENT (no user doc)');
        }
        
        // Step 8: AuthContext role check simulation
        console.log('\n📋 STEP 8: AuthContext Role Check Simulation');
        console.log('═'.repeat(50));
        
        console.log('Simulating AuthContext role detection...');
        
        let authContextRole;
        if (adminDoc.exists()) {
            authContextRole = 'admin';
            console.log('AuthContext would detect: ADMIN');
        } else if (userDoc.exists()) {
            const userData = userDoc.data();
            authContextRole = userData.role || 'student';
            console.log('AuthContext would detect:', authContextRole.toUpperCase());
        } else {
            authContextRole = 'student';
            console.log('AuthContext would detect: STUDENT (no user doc)');
        }
        
        // Step 9: Consistency check
        console.log('\n📋 STEP 9: Consistency Analysis');
        console.log('═'.repeat(50));
        
        console.log('Role detection comparison:');
        console.log('  - SignIn.jsx would detect:', signInRole);
        console.log('  - AuthContext would detect:', authContextRole);
        console.log('  - Final role should be:', finalRole);
        
        if (signInRole === authContextRole && authContextRole === finalRole) {
            console.log('✅ All role detection methods are consistent');
        } else {
            console.log('❌ INCONSISTENT ROLE DETECTION!');
            console.log('🚨 This could cause redirect issues');
        }
        
        // Step 10: Recommendations
        console.log('\n📋 STEP 10: Recommendations & Actions');
        console.log('═'.repeat(50));
        
        if (finalRole === 'parent' && window.location.pathname !== '/dashboard-parent') {
            console.log('🎯 IMMEDIATE ACTION NEEDED:');
            console.log('   1. User should be on parent dashboard');
            console.log('   2. Run: window.location.href = "/dashboard-parent"');
            console.log('');
            console.log('🔧 ROOT CAUSE ANALYSIS:');
            
            if (!userDoc.exists()) {
                console.log('   - Missing user document was the issue (now fixed)');
            } else if (userData.role !== 'parent') {
                console.log('   - User role in database needs to be updated to "parent"');
            } else {
                console.log('   - Possible race condition in authentication flow');
                console.log('   - SignIn.jsx may be redirecting before AuthContext loads');
            }
        }
        
        console.log('\n✅ Complete authentication flow debug finished!');
        console.log('📊 Summary: User "' + currentUser.email + '" with role "' + finalRole + '"');
        
        return {
            user: currentUser,
            userData: userData,
            finalRole: finalRole,
            isOnCorrectDashboard: window.location.pathname === expectedPath,
            expectedPath: expectedPath,
            currentPath: window.location.pathname
        };
        
    } catch (error) {
        console.error('❌ Error during authentication flow debug:', error);
        
        if (error.code === 'permission-denied') {
            console.log('🚨 Permission denied - Firebase Security Rules issue');
            console.log('💡 Check Firebase Console > Firestore > Rules');
        }
        
        throw error;
    }
}

// Quick fix function for parent users
async function quickFixParentRedirect() {
    console.log('🔧 Quick Fix: Parent Redirect');
    
    try {
        const { auth, db } = await import('/src/firebase/config.js');
        const currentUser = auth.currentUser;
        
        if (!currentUser) {
            console.log('❌ No user authenticated');
            return;
        }
        
        const { doc, getDoc, setDoc, updateDoc } = await import('firebase/firestore');
        
        // Ensure user document exists with parent role
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (!userDoc.exists()) {
            console.log('🔧 Creating user document with parent role...');
            await setDoc(userDocRef, {
                uid: currentUser.uid,
                email: currentUser.email,
                name: currentUser.displayName || 'Parent User',
                role: 'parent',
                status: 'active',
                createdAt: new Date(),
                updatedAt: new Date(),
                emailVerified: currentUser.emailVerified
            });
            console.log('✅ User document created');
        } else {
            const userData = userDoc.data();
            if (userData.role !== 'parent') {
                console.log('🔧 Updating role to parent...');
                await updateDoc(userDocRef, {
                    role: 'parent',
                    updatedAt: new Date()
                });
                console.log('✅ Role updated to parent');
            }
        }
        
        // Redirect to parent dashboard
        console.log('🔄 Redirecting to parent dashboard...');
        window.location.href = '/dashboard-parent';
        
    } catch (error) {
        console.error('❌ Error in quick fix:', error);
    }
}

// Test authentication state monitoring
function monitorAuthState() {
    console.log('👁️ Starting authentication state monitor...');
    
    let authStateChanges = 0;
    
    const checkAuth = () => {
        authStateChanges++;
        
        import('/src/firebase/config.js').then(({ auth }) => {
            const user = auth.currentUser;
            console.log(`📊 Auth State Check #${authStateChanges}:`);
            console.log('  - User:', user ? user.email : 'None');
            console.log('  - URL:', window.location.pathname);
            console.log('  - Time:', new Date().toLocaleTimeString());
        });
    };
    
    // Check every 2 seconds for 30 seconds
    const intervalId = setInterval(checkAuth, 2000);
    setTimeout(() => {
        clearInterval(intervalId);
        console.log('⏰ Authentication monitoring stopped');
    }, 30000);
    
    console.log('👁️ Monitor will run for 30 seconds...');
}

// Export functions to window
window.debugCompleteAuthFlow = debugCompleteAuthFlow;
window.quickFixParentRedirect = quickFixParentRedirect;
window.monitorAuthState = monitorAuthState;

console.log('📋 Available debug functions:');
console.log('1. debugCompleteAuthFlow() - Complete authentication analysis');
console.log('2. quickFixParentRedirect() - Quick fix for parent redirect issue');
console.log('3. monitorAuthState() - Monitor auth state changes over time');
console.log('');
console.log('🎯 For parent redirect issues, start with:');
console.log('   debugCompleteAuthFlow()');
