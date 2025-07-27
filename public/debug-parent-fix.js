// Test Parent Role Creation and Login Flow
// Run this in browser console

// Function to create test parent user in Firestore
async function createTestParent() {
    try {
        // Import Firebase functions
        const { db } = await import('./src/firebase/config.js');
        const { collection, addDoc } = await import('firebase/firestore');
        
        const testParentData = {
            email: 'test.parent@gmail.com',
            name: 'Test Parent User',
            role: 'parent', // This is the key field
            status: 'active',
            createdAt: new Date(),
            updatedAt: new Date(),
            emailVerified: true,
            // Parent specific data
            childrenInfo: {
                childAge: '17',
                childEducationLevel: 'high-school',
                relationshipToChild: 'parent'
            },
            contactInfo: {
                phone: '+1234567890'
            },
            address: {
                country: 'Indonesia',
                province: 'Jakarta',
                city: 'Jakarta',
                district: 'Central Jakarta'
            }
        };
        
        const docRef = await addDoc(collection(db, 'users'), testParentData);
        console.log('✅ Test parent created with ID:', docRef.id);
        console.log('📧 Email: test.parent@gmail.com');
        console.log('🔐 You can now create this user in Firebase Auth with password: testparent123');
        return docRef.id;
        
    } catch (error) {
        console.error('❌ Error creating test parent:', error);
    }
}

// Function to check current user role
async function checkCurrentUserRole() {
    try {
        const { auth, db } = await import('./src/firebase/config.js');
        const { doc, getDoc } = await import('firebase/firestore');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ No user currently logged in');
            return;
        }
        
        console.log('👤 Current User UID:', currentUser.uid);
        console.log('📧 Current User Email:', currentUser.email);
        
        // Check in users collection
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
            const userData = userDoc.data();
            console.log('✅ User data found:', userData);
            console.log('🏷️ User role:', userData.role);
            return userData.role;
        } else {
            console.log('❌ User document not found in Firestore');
            return null;
        }
        
    } catch (error) {
        console.error('❌ Error checking user role:', error);
    }
}

// Function to update current user role to parent
async function makeCurrentUserParent() {
    try {
        const { auth, db } = await import('./src/firebase/config.js');
        const { doc, updateDoc } = await import('firebase/firestore');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ No user currently logged in');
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
        
        console.log('✅ Current user updated to parent role');
        console.log('🔄 Please refresh the page to see changes');
        
    } catch (error) {
        console.error('❌ Error updating user role:', error);
    }
}

// Function to check all users and their roles
async function listAllUsers() {
    try {
        const { db } = await import('./src/firebase/config.js');
        const { collection, getDocs } = await import('firebase/firestore');
        
        const usersSnapshot = await getDocs(collection(db, 'users'));
        
        console.log('📋 All users in database:');
        usersSnapshot.forEach((doc) => {
            const userData = doc.data();
            console.log(`ID: ${doc.id}`);
            console.log(`  Email: ${userData.email}`);
            console.log(`  Name: ${userData.name || 'N/A'}`);
            console.log(`  Role: ${userData.role || 'NO ROLE'}`);
            console.log('  ---');
        });
        
    } catch (error) {
        console.error('❌ Error listing users:', error);
    }
}

// Export functions to window for browser console use
window.createTestParent = createTestParent;
window.checkCurrentUserRole = checkCurrentUserRole; 
window.makeCurrentUserParent = makeCurrentUserParent;
window.listAllUsers = listAllUsers;

console.log('🔧 Parent Role Debug Functions Loaded:');
console.log('1. createTestParent() - Create a test parent user');
console.log('2. checkCurrentUserRole() - Check current logged in user role');  
console.log('3. makeCurrentUserParent() - Convert current user to parent role');
console.log('4. listAllUsers() - List all users and their roles');
