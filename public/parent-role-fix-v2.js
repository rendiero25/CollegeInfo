/**
 * Enhanced Parent Role Fix Script - For Browser Console
 * Use this when parent users are redirected to student dashboard despite having role 'parent' in database
 */

// Function to debug current authentication state and fix parent role issue
async function fixParentRoleIssue() {
    try {
        const { auth, db } = await import('./src/firebase/config.js');
        const { doc, getDoc, updateDoc } = await import('firebase/firestore');
        
        console.log('🚀 === PARENT ROLE ISSUE DEBUG & FIX ===');
        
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
        
        // Check user document in Firestore
        console.log('\n🔍 Checking user document in Firestore...');
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
            const userData = userDoc.data();
            console.log('✅ User document found');
            console.log('📋 Current role in database:', userData.role);
            
            if (userData.role === 'parent') {
                console.log('✅ Role is already "parent" in database');
                console.log('🔧 The issue is likely in authentication flow or routing');
                
                // Check current page
                console.log('\n🌐 Current URL:', window.location.pathname);
                
                if (window.location.pathname.includes('dashboard-student')) {
                    console.log('❌ Currently on student dashboard - this is the bug!');
                    console.log('🔄 Forcing redirect to parent dashboard...');
                    
                    // Force redirect to parent dashboard
                    window.location.href = '/dashboard-parent';
                    return;
                } else if (window.location.pathname.includes('dashboard-parent')) {
                    console.log('✅ Already on parent dashboard - no issue');
                    return;
                }
                
                console.log('\n💡 Suggested fixes:');
                console.log('1. Refresh the page (some auth states may be cached)');
                console.log('2. Logout and login again');
                console.log('3. Check browser console for AuthContext errors');
                
            } else {
                console.log(`❌ Role is "${userData.role}" but should be "parent"`);
                console.log('🔄 Updating role to parent...');
                
                await updateDoc(userDocRef, {
                    role: 'parent',
                    updatedAt: new Date(),
                    childrenInfo: {
                        childAge: '16-18',
                        childEducationLevel: 'high-school',
                        relationshipToChild: 'parent'
                    }
                });
                
                console.log('✅ Role updated to parent in database');
                console.log('🔄 Refreshing page in 3 seconds...');
                
                setTimeout(() => {
                    window.location.reload();
                }, 3000);
            }
        } else {
            console.log('❌ User document not found in Firestore');
            console.log('🔧 Creating parent user document...');
            
            await updateDoc(userDocRef, {
                email: currentUser.email,
                name: currentUser.displayName || 'Parent User',
                role: 'parent', // Set as parent
                status: 'active',
                createdAt: new Date(),
                updatedAt: new Date(),
                emailVerified: currentUser.emailVerified,
                childrenInfo: {
                    childAge: '16-18',
                    childEducationLevel: 'high-school',
                    relationshipToChild: 'parent'
                }
            });
            
            console.log('✅ Parent user document created');
            console.log('🔄 Refreshing page...');
            setTimeout(() => window.location.reload(), 2000);
        }
        
    } catch (error) {
        console.error('❌ Error in fix function:', error);
        if (error.code === 'permission-denied') {
            console.error('🔒 Permission denied - check Firebase Security Rules');
        }
    }
}

// Function to quickly redirect to parent dashboard
function forceRedirectToParentDashboard() {
    console.log('🔄 Force redirecting to parent dashboard...');
    window.location.href = '/dashboard-parent';
}

// Function to check current authentication state
async function debugAuthState() {
    try {
        const { auth, db } = await import('./src/firebase/config.js');
        const { doc, getDoc } = await import('firebase/firestore');
        
        console.log('🔍 === CURRENT AUTH STATE ===');
        
        const currentUser = auth.currentUser;
        if (currentUser) {
            console.log('👤 Logged in user:', currentUser.email);
            
            const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
            if (userDoc.exists()) {
                console.log('📋 Firestore role:', userDoc.data().role);
            }
            
            console.log('🌐 Current page:', window.location.pathname);
        } else {
            console.log('❌ No user logged in');
        }
        
    } catch (error) {
        console.error('❌ Error checking auth state:', error);
    }
}

// Function to list all parent users in the system
async function listParentUsers() {
    try {
        const { db } = await import('./src/firebase/config.js');
        const { collection, query, where, getDocs } = await import('firebase/firestore');
        
        console.log('🔍 Looking for parent users in database...');
        
        const usersRef = collection(db, 'users');
        const parentQuery = query(usersRef, where('role', '==', 'parent'));
        const snapshot = await getDocs(parentQuery);
        
        if (snapshot.empty) {
            console.log('❌ No parent users found in database');
        } else {
            console.log(`✅ Found ${snapshot.size} parent user(s):`);
            snapshot.forEach((doc) => {
                const data = doc.data();
                console.log(`  - ${data.email} (${doc.id})`);
            });
        }
        
    } catch (error) {
        console.error('❌ Error listing parent users:', error);
    }
}

// Export functions to window for console access
window.fixParentRoleIssue = fixParentRoleIssue;
window.forceRedirectToParentDashboard = forceRedirectToParentDashboard;
window.debugAuthState = debugAuthState;
window.listParentUsers = listParentUsers;

// Auto load message
console.log('🔧 Parent Role Fix Script Loaded!');
console.log('Available functions:');
console.log('- fixParentRoleIssue() - Main debug & fix function');
console.log('- forceRedirectToParentDashboard() - Force redirect to parent dashboard');
console.log('- debugAuthState() - Check current authentication state');
console.log('- listParentUsers() - List all parent users in database');
console.log('\n💡 If parent users are being redirected to student dashboard:');
console.log('   Run: fixParentRoleIssue()');

// Auto-run debug state check
setTimeout(() => {
    if (window.debugAuthState) {
        window.debugAuthState();
    }
}, 1000);
