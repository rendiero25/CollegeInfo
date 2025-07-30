// 🔧 CREATE ADMIN USER SCRIPT
// Jalankan ini di console browser untuk memastikan ada admin user

async function createAdminUserIfNeeded() {
  console.log('🔧 Checking and creating admin user if needed...');
  
  try {
    // Get Firebase instances
    const auth = window.firebaseAuth || window.auth;
    const db = window.db || window.firebaseDb;
    const { collection, doc, getDoc, setDoc, getDocs, query, where } = 
          window.firebaseFirestore || await import('firebase/firestore');
    
    if (!auth || !db) {
      console.error('❌ Firebase not initialized properly');
      return;
    }
    
    const currentUser = auth.currentUser;
    if (!currentUser) {
      console.error('❌ No user logged in');
      return;
    }
    
    console.log('👤 Current user:', currentUser.email);
    
    // Check if current user is admin
    const userDocRef = doc(db, 'users', currentUser.uid);
    const userDoc = await getDoc(userDocRef);
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      console.log('📋 Current user data:', userData);
      
      if (userData.role === 'admin') {
        console.log('✅ Current user is already admin!');
        return userData;
      } else {
        console.log('🔧 Current user is not admin. Setting as admin...');
        
        // Update current user to be admin
        await setDoc(userDocRef, {
          ...userData,
          role: 'admin',
          updatedAt: new Date()
        }, { merge: true });
        
        console.log('✅ Current user updated to admin role!');
        
        // Verify update
        const updatedDoc = await getDoc(userDocRef);
        const updatedData = updatedDoc.data();
        console.log('✅ Verified admin data:', updatedData);
        
        return updatedData;
      }
    } else {
      console.log('🔧 User document not found. Creating admin user document...');
      
      const adminData = {
        email: currentUser.email,
        displayName: currentUser.displayName || 'Admin User',
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await setDoc(userDocRef, adminData);
      console.log('✅ Admin user document created!', adminData);
      
      return adminData;
    }
    
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    
    // Fallback manual instructions
    console.log('💡 MANUAL STEPS:');
    console.log('1. Go to Firebase Console > Firestore Database');
    console.log('2. Find your user document in /users collection');
    console.log('3. Add field: role = "admin"');
    console.log('4. Save changes');
  }
}

// Also create a test user for testing
async function createTestUser() {
  console.log('🧪 Creating test user for chat testing...');
  
  try {
    const db = window.db || window.firebaseDb;
    const { collection, doc, setDoc } = 
          window.firebaseFirestore || await import('firebase/firestore');
    
    if (!db) {
      console.error('❌ Firebase db not available');
      return;
    }
    
    // Create a test user document (won't create auth account, just Firestore doc)
    const testUserId = 'test-user-' + Date.now();
    const testUserData = {
      email: 'testuser@example.com',
      displayName: 'Test User',
      role: 'student',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const testUserRef = doc(db, 'users', testUserId);
    await setDoc(testUserRef, testUserData);
    
    console.log('✅ Test user created:', testUserId);
    console.log('📋 Test user data:', testUserData);
    
    return { id: testUserId, ...testUserData };
    
  } catch (error) {
    console.error('❌ Error creating test user:', error);
  }
}

// Export functions
window.createAdminUserIfNeeded = createAdminUserIfNeeded;
window.createTestUser = createTestUser;

console.log('🔧 Admin user utilities loaded');
console.log('📋 Available functions:');
console.log('  - createAdminUserIfNeeded() // Make current user admin');
console.log('  - createTestUser() // Create test user for testing');
