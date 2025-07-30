// 🔍 DEBUG ADMIN USER DETECTION
// Paste script ini di browser console untuk check admin detection

async function debugAdminUserDetection() {
  console.log('🔍 DEBUGGING ADMIN USER DETECTION');
  console.log('=' .repeat(50));
  
  try {
    // Get Firebase
    const auth = window.firebaseAuth || window.auth;
    const db = window.db || window.firebaseDb;
    const { collection, getDocs, query, where, doc, getDoc } = 
          await import('firebase/firestore');
    
    if (!auth?.currentUser || !db) {
      console.error('❌ Firebase not ready or user not logged in');
      return;
    }
    
    const currentUser = auth.currentUser;
    const currentUserId = currentUser.uid;
    
    console.log('👤 Current User Info:');
    console.log('   UID:', currentUserId);
    console.log('   Email:', currentUser.email);
    console.log('   Display Name:', currentUser.displayName);
    
    // 1. Check current user in users collection
    console.log('\n📋 1. CHECKING CURRENT USER IN USERS COLLECTION:');
    const currentUserDoc = await getDoc(doc(db, 'users', currentUserId));
    
    if (currentUserDoc.exists()) {
      const currentUserData = currentUserDoc.data();
      console.log('✅ Current user found in users collection:');
      console.log('   Email:', currentUserData.email);
      console.log('   Role:', currentUserData.role);
      console.log('   Display Name:', currentUserData.displayName);
      console.log('   Created At:', currentUserData.createdAt?.toDate?.() || currentUserData.createdAt);
      
      if (currentUserData.role === 'admin') {
        console.log('✅ Current user IS ADMIN in users collection');
      } else {
        console.log('❌ Current user is NOT admin in users collection');
        console.log('   Current role:', currentUserData.role);
      }
    } else {
      console.log('❌ Current user NOT FOUND in users collection');
    }
    
    // 2. Check ALL users with admin role
    console.log('\n📋 2. SEARCHING ALL USERS WITH ADMIN ROLE:');
    const adminQuery = query(collection(db, 'users'), where('role', '==', 'admin'));
    const adminSnapshot = await getDocs(adminQuery);
    
    console.log(`🔍 Total users with role='admin': ${adminSnapshot.size}`);
    
    if (adminSnapshot.empty) {
      console.log('❌ NO ADMIN USERS FOUND!');
      console.log('💡 This is likely the root cause of the problem');
    } else {
      console.log('✅ Admin users found:');
      adminSnapshot.forEach((doc, index) => {
        const adminData = doc.data();
        console.log(`   Admin ${index + 1}:`);
        console.log(`     UID: ${doc.id}`);
        console.log(`     Email: ${adminData.email}`);
        console.log(`     Display Name: ${adminData.displayName}`);
        console.log(`     Role: ${adminData.role}`);
        console.log(`     Is Current User: ${doc.id === currentUserId ? 'YES ✅' : 'NO'}`);
      });
    }
    
    // 3. Check admins collection (legacy)
    console.log('\n📋 3. CHECKING LEGACY ADMINS COLLECTION:');
    const adminsSnapshot = await getDocs(collection(db, 'admins'));
    
    console.log(`🔍 Total documents in admins collection: ${adminsSnapshot.size}`);
    
    if (adminsSnapshot.empty) {
      console.log('❌ No documents in admins collection');
    } else {
      console.log('✅ Admins collection documents:');
      adminsSnapshot.forEach((doc, index) => {
        const adminData = doc.data();
        console.log(`   Admin ${index + 1}:`);
        console.log(`     UID: ${doc.id}`);
        console.log(`     Data:`, adminData);
        console.log(`     Is Current User: ${doc.id === currentUserId ? 'YES ✅' : 'NO'}`);
      });
    }
    
    // 4. Test ChatWidget admin detection logic
    console.log('\n📋 4. TESTING CHATWIDGET ADMIN DETECTION:');
    console.log('🔍 Simulating ChatWidget admin search...');
    
    // This is exactly what ChatWidget does
    const usersRef = collection(db, 'users');
    const chatWidgetAdminQuery = query(usersRef, where('role', '==', 'admin'));
    const chatWidgetAdminSnapshot = await getDocs(chatWidgetAdminQuery);
    
    if (chatWidgetAdminSnapshot.empty) {
      console.log('❌ ChatWidget would NOT find any admin users');
      console.log('💡 This explains why chat creation fails');
    } else {
      console.log('✅ ChatWidget would find these admin users:');
      chatWidgetAdminSnapshot.forEach((doc, index) => {
        const adminData = doc.data();
        console.log(`   Admin ${index + 1}: ${adminData.email} (${doc.id})`);
      });
      
      const firstAdmin = chatWidgetAdminSnapshot.docs[0];
      console.log('🎯 ChatWidget would use first admin:', {
        id: firstAdmin.id,
        email: firstAdmin.data().email,
        role: firstAdmin.data().role
      });
    }
    
    // 5. Check existing chats
    console.log('\n📋 5. CHECKING EXISTING CHATS:');
    const chatsSnapshot = await getDocs(collection(db, 'chats'));
    console.log(`🔍 Total chats in database: ${chatsSnapshot.size}`);
    
    if (chatsSnapshot.size === 0) {
      console.log('❌ No chats exist in database');
    } else {
      console.log('✅ Existing chats:');
      let adminChatsCount = 0;
      
      chatsSnapshot.forEach((doc, index) => {
        const chatData = doc.data();
        console.log(`   Chat ${index + 1}: ${doc.id}`);
        console.log(`     Participants: ${JSON.stringify(chatData.participants)}`);
        console.log(`     Participant Roles: ${JSON.stringify(chatData.participantRoles)}`);
        console.log(`     Last Message: "${chatData.lastMessage}"`);
        
        // Check if current user is in this chat
        const userInChat = chatData.participants?.includes(currentUserId);
        const hasAdminRole = chatData.participantRoles?.includes('admin');
        console.log(`     Current user in chat: ${userInChat ? 'YES' : 'NO'}`);
        console.log(`     Has admin role: ${hasAdminRole ? 'YES' : 'NO'}`);
        
        if (userInChat && hasAdminRole) {
          adminChatsCount++;
          console.log('     🎯 THIS CHAT SHOULD APPEAR IN MANAGECHATS');
        }
      });
      
      console.log(`📊 Chats that should appear in ManageChats: ${adminChatsCount}`);
    }
    
    // 6. DIAGNOSIS AND RECOMMENDATIONS
    console.log('\n🎯 DIAGNOSIS AND RECOMMENDATIONS:');
    console.log('=' .repeat(50));
    
    if (adminSnapshot.empty) {
      console.log('🚨 ROOT CAUSE: NO ADMIN USERS EXIST');
      console.log('🔧 SOLUTION: Create admin user');
      console.log('   Run this command:');
      console.log(`
async function fixAdminUser() {
  const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  const db = window.db || window.firebaseDb;
  const auth = window.firebaseAuth || window.auth;
  const user = auth.currentUser;
  
  await setDoc(doc(db, 'users', user.uid), {
    email: user.email,
    displayName: user.displayName || 'Admin',
    role: 'admin',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  }, { merge: true });
  
  console.log('✅ Admin user created/updated');
}
fixAdminUser();
      `);
    } else if (!currentUserDoc.exists() || currentUserDoc.data().role !== 'admin') {
      console.log('🚨 ISSUE: CURRENT USER IS NOT ADMIN');
      console.log('🔧 SOLUTION: Update current user role to admin');
    } else if (chatsSnapshot.size === 0) {
      console.log('🚨 ISSUE: NO CHATS EXIST');
      console.log('🔧 SOLUTION: Create test chat between user and admin');
    } else {
      console.log('✅ Admin detection looks good');
      console.log('💡 Issue might be in ManageChats filtering logic or Firebase rules');
    }
    
  } catch (error) {
    console.error('❌ Error during debug:', error);
  }
}

// Auto-run
console.log('🔍 Admin User Detection Debug Script Loaded');
console.log('📋 Run: debugAdminUserDetection()');
window.debugAdminUserDetection = debugAdminUserDetection;
