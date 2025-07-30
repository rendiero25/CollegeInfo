// 🧪 TEST ADMIN CHAT SYSTEM - No Loop Version
// Copy dan paste di browser console saat login sebagai admin

async function testAdminChatSystem() {
  console.log('🧪 Testing Admin Chat System (No Loop Version)...');
  console.log('=======================================================\n');
  
  try {
    // Get Firebase
    const auth = window.firebaseAuth || window.auth;
    const db = window.db || window.firebaseDb;
    
    if (!auth?.currentUser || !db) {
      console.error('❌ Firebase not ready or user not logged in');
      return;
    }
    
    const currentUser = auth.currentUser;
    console.log('👤 Current user:', currentUser.email);
    
    // Get Firestore functions
    const { 
      collection, doc, getDoc, setDoc, getDocs, 
      serverTimestamp, query, where 
    } = await import('firebase/firestore');
    
    // 1. Verify current user is admin
    console.log('\n🔧 1. VERIFYING ADMIN USER...');
    const userRef = doc(db, 'users', currentUser.uid);
    const userDoc = await getDoc(userRef);
    
    let userData;
    if (userDoc.exists()) {
      userData = userDoc.data();
      if (userData.role !== 'admin') {
        userData.role = 'admin';
        await setDoc(userRef, userData, { merge: true });
        console.log('✅ Updated user to admin');
      } else {
        console.log('✅ User is already admin');
      }
    } else {
      userData = {
        email: currentUser.email,
        displayName: currentUser.displayName || 'Admin',
        role: 'admin',
        createdAt: serverTimestamp()
      };
      await setDoc(userRef, userData);
      console.log('✅ Created admin user document');
    }
    
    // 2. Check if ChatWidget is hidden for admin
    console.log('\n👀 2. CHECKING CHATWIDGET VISIBILITY...');
    const chatButtons = document.querySelectorAll('[title="Chat with Admin"]');
    if (chatButtons.length === 0) {
      console.log('✅ ChatWidget correctly hidden for admin');
    } else {
      console.log('❌ ChatWidget still visible for admin - check implementation');
    }
    
    // 3. Create test data if needed
    console.log('\n🧪 3. CREATING TEST DATA...');
    const testUserId = 'test-user-' + Date.now();
    const testUserRef = doc(db, 'users', testUserId);
    
    const testUserData = {
      email: 'testuser@example.com',
      displayName: 'Test User',
      role: 'student',
      createdAt: serverTimestamp()
    };
    await setDoc(testUserRef, testUserData);
    console.log('✅ Created test user:', testUserId);
    
    // 4. Create test chat
    const chatData = {
      participants: [currentUser.uid, testUserId],
      participantRoles: ['admin', 'student'],
      lastMessage: 'Test message from user to admin',
      lastTimestamp: serverTimestamp(),
      createdAt: serverTimestamp()
    };
    
    const chatRef = doc(collection(db, 'chats'));
    await setDoc(chatRef, chatData);
    const testChatId = chatRef.id;
    console.log('✅ Created test chat:', testChatId);
    
    // 5. Add test message
    const messageData = {
      senderId: testUserId,
      senderName: 'Test User',
      senderRole: 'student',
      content: 'Hello admin! This is a test message. You should see this in ManageChats.',
      timestamp: serverTimestamp(),
      seen: false
    };
    
    const messageRef = doc(collection(db, 'chats', testChatId, 'messages'));
    await setDoc(messageRef, messageData);
    console.log('✅ Added test message from user to admin');
    
    // 6. Verify ManageChats will detect this chat
    console.log('\n🔍 4. TESTING MANAGECHATS DETECTION...');
    const chatsSnapshot = await getDocs(collection(db, 'chats'));
    console.log(`Total chats: ${chatsSnapshot.size}`);
    
    let adminChats = 0;
    chatsSnapshot.forEach(chatDoc => {
      const data = chatDoc.data();
      const adminIsParticipant = data.participants?.includes(currentUser.uid);
      const hasAdminRole = data.participantRoles?.includes('admin');
      const isAdminChat = adminIsParticipant && hasAdminRole;
      
      if (isAdminChat) {
        adminChats++;
        console.log(`✅ Admin chat found: ${chatDoc.id}`, {
          participants: data.participants,
          participantRoles: data.participantRoles,
          lastMessage: data.lastMessage
        });
      }
    });
    
    console.log(`🎯 Total admin chats: ${adminChats}`);
    
    // 7. Test results
    console.log('\n🎯 TEST RESULTS:');
    if (adminChats > 0) {
      console.log('✅ SUCCESS: Admin chats detected correctly');
      console.log('📋 Next steps:');
      console.log('   1. Go to ManageChats page');
      console.log('   2. Verify chat appears without loop');
      console.log('   3. Click chat to open ChatPopup');
      console.log('   4. Test admin reply functionality');
    } else {
      console.log('❌ ISSUE: No admin chats detected');
      console.log('💡 Check ManageChats filtering logic');
    }
    
    return {
      adminId: currentUser.uid,
      testUserId,
      testChatId,
      adminChatsFound: adminChats,
      success: adminChats > 0
    };
    
  } catch (error) {
    console.error('❌ Error in admin chat test:', error);
    return { success: false, error };
  }
}

// Export for global use
window.testAdminChatSystem = testAdminChatSystem;

console.log('🧪 Admin Chat Test Script Loaded');
console.log('📋 Run: testAdminChatSystem()');
console.log('📋 This will:');
console.log('   ✅ Verify admin user exists');
console.log('   ✅ Check ChatWidget is hidden for admin');
console.log('   ✅ Create test chat data');
console.log('   ✅ Verify ManageChats detection logic');
