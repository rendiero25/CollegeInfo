// 🔧 QUICK FIX: CREATE ADMIN USER
// Copy dan paste script ini di browser console saat login sebagai admin

async function quickFixAdminUser() {
  console.log('🔧 QUICK FIX: Creating/updating admin user...');
  
  try {
    // Get Firebase
    const auth = window.firebaseAuth || window.auth;
    const db = window.db || window.firebaseDb;
    const { doc, setDoc, serverTimestamp, getDoc } = await import('firebase/firestore');
    
    if (!auth?.currentUser || !db) {
      console.error('❌ Firebase not ready or user not logged in');
      return;
    }
    
    const currentUser = auth.currentUser;
    console.log('👤 Current user:', currentUser.email);
    
    // 1. Update/create current user as admin
    const userRef = doc(db, 'users', currentUser.uid);
    const existingUser = await getDoc(userRef);
    
    const userData = {
      email: currentUser.email,
      displayName: currentUser.displayName || currentUser.email.split('@')[0],
      role: 'admin',
      updatedAt: serverTimestamp()
    };
    
    if (!existingUser.exists()) {
      userData.createdAt = serverTimestamp();
    }
    
    await setDoc(userRef, userData, { merge: true });
    console.log('✅ Admin user updated in users collection:', userData);
    
    // 2. Verify admin user exists
    const verifyDoc = await getDoc(userRef);
    if (verifyDoc.exists()) {
      const verifyData = verifyDoc.data();
      console.log('✅ Verified admin user:', {
        uid: currentUser.uid,
        email: verifyData.email,
        role: verifyData.role,
        displayName: verifyData.displayName
      });
      
      if (verifyData.role === 'admin') {
        console.log('✅ SUCCESS: User is now admin!');
        console.log('🔄 Now ChatWidget should be able to find admin user');
        console.log('🔄 Refresh ManageChats page to test');
        return true;
      }
    }
    
    console.log('❌ Failed to create admin user');
    return false;
    
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    return false;
  }
}

// Auto-export function
window.quickFixAdminUser = quickFixAdminUser;

console.log('🔧 Quick fix script loaded');
console.log('📋 Run: quickFixAdminUser()');
