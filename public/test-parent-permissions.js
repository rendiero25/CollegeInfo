// Parent Role Test Script - Run after fixing Firebase Rules
// This script helps test parent functionality after applying security rules fix

console.log('🔧 Parent Role Test Functions Loaded');

// Function to test current user permissions
window.testParentPermissions = async function() {
    try {
        console.log('🧪 Testing parent permissions...');
        
        const { auth, db } = await import('/src/firebase/config.js');
        const { doc, getDoc, collection, getDocs, query, where } = await import('firebase/firestore');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ No user logged in');
            return;
        }
        
        console.log('👤 Current user:', currentUser.email);
        
        // Test 1: Read own user data
        try {
            console.log('🧪 Test 1: Reading own user data...');
            const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
            if (userDoc.exists()) {
                console.log('✅ Can read own user data');
                console.log('📋 User role:', userDoc.data().role);
            } else {
                console.log('❌ User document not found');
            }
        } catch (error) {
            console.error('❌ Test 1 failed:', error.message);
        }
        
        // Test 2: Read other users (needed for parent-student connections)
        try {
            console.log('🧪 Test 2: Reading students list...');
            const usersRef = collection(db, 'users');
            const studentsQuery = query(usersRef, where('role', '==', 'student'));
            const studentsSnapshot = await getDocs(studentsQuery);
            console.log(`✅ Can read ${studentsSnapshot.size} students`);
        } catch (error) {
            console.error('❌ Test 2 failed:', error.message);
        }
        
        // Test 3: Read notifications
        try {
            console.log('🧪 Test 3: Reading notifications...');
            const notificationsRef = collection(db, 'notifications');
            const notificationsQuery = query(notificationsRef, where('userId', '==', currentUser.uid));
            const notificationsSnapshot = await getDocs(notificationsQuery);
            console.log(`✅ Can read ${notificationsSnapshot.size} notifications`);
        } catch (error) {
            console.error('❌ Test 3 failed:', error.message);
        }
        
        console.log('🎉 Permission tests completed!');
        
    } catch (error) {
        console.error('❌ Error during permission tests:', error);
    }
};

// Function to check if user should be redirected to parent dashboard
window.checkParentRedirect = async function() {
    try {
        const { auth, db } = await import('/src/firebase/config.js');
        const { doc, getDoc } = await import('firebase/firestore');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ No user logged in');
            return;
        }
        
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
            const userData = userDoc.data();
            console.log('👤 User email:', currentUser.email);
            console.log('🏷️ User role:', userData.role);
            
            if (userData.role === 'parent') {
                console.log('✅ User is parent - should redirect to /dashboard-parent');
                if (window.location.pathname !== '/dashboard-parent') {
                    console.log('🔄 Redirecting to parent dashboard...');
                    window.location.href = '/dashboard-parent';
                }
            } else {
                console.log(`ℹ️ User role is '${userData.role}' - not parent`);
            }
        }
        
    } catch (error) {
        console.error('❌ Error checking parent redirect:', error);
    }
};

// Function to convert current user to parent (for testing)
window.convertToParent = async function() {
    try {
        const { auth, db } = await import('/src/firebase/config.js');
        const { doc, updateDoc } = await import('firebase/firestore');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ No user logged in');
            return;
        }
        
        await updateDoc(doc(db, 'users', currentUser.uid), {
            role: 'parent',
            updatedAt: new Date(),
            childrenInfo: {
                childAge: '16',
                childEducationLevel: 'high-school',
                relationshipToChild: 'parent'
            }
        });
        
        console.log('✅ User converted to parent role');
        console.log('🔄 Please refresh page to see changes');
        
    } catch (error) {
        console.error('❌ Error converting to parent:', error);
    }
};

console.log('📋 Available functions:');
console.log('• testParentPermissions() - Test Firebase permissions');
console.log('• checkParentRedirect() - Check if should redirect to parent dashboard'); 
console.log('• convertToParent() - Convert current user to parent role');
