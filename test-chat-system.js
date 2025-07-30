// 🧪 SIMPLE CHAT TEST SCRIPT
// Copy dan jalankan di browser console

async function testChatSystem() {
  console.log('🧪 Testing Chat System...');
  console.log('========================\n');
  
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
      collection, doc, getDoc, setDoc, getDocs, addDoc,
      serverTimestamp, query, where 
    } = await import('firebase/firestore');
    
    // 1. Make sure current user is admin
    console.log('\n🔧 1. ENSURING ADMIN USER...');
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
    
    // 2. Create a test user if not exists
    console.log('\n🧪 2. CREATING TEST USER...');
    const testUserId = 'test-user-123';
    const testUserRef = doc(db, 'users', testUserId);
    const testUserDoc = await getDoc(testUserRef);
    
    let testUserData;
    if (!testUserDoc.exists()) {
      testUserData = {
        email: 'testuser@example.com',
        displayName: 'Test User',
        role: 'student',
        createdAt: serverTimestamp()
      };
      await setDoc(testUserRef, testUserData);
      console.log('✅ Created test user');
    } else {
      testUserData = testUserDoc.data();
      console.log('✅ Test user already exists');
    }
    
    // 3. Create a test chat between admin and test user
    console.log('\n💬 3. CREATING TEST CHAT...');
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
    
    // 4. Add test message to chat
    console.log('\n📝 4. ADDING TEST MESSAGE...');
    const messageData = {
      senderId: testUserId,
      senderName: 'Test User',
      senderRole: 'student',
      content: 'Hello admin! This is a test message. Can you see this in ManageChats?',
      timestamp: serverTimestamp(),
      seen: false
    };
    
    const messageRef = doc(collection(db, 'chats', testChatId, 'messages'));
    await setDoc(messageRef, messageData);
    console.log('✅ Added test message from user to admin');
    
    // 5. Verify the data
    console.log('\n✅ 5. VERIFICATION:');
    console.log('Admin user ID:', currentUser.uid);
    console.log('Test user ID:', testUserId);
    console.log('Test chat ID:', testChatId);
    console.log('Chat participants:', chatData.participants);
    console.log('Chat participant roles:', chatData.participantRoles);
    
    // 6. Test ManageChats filtering logic
    console.log('\n🔍 6. TESTING MANAGECHATS LOGIC...');
    const chatsSnapshot = await getDocs(collection(db, 'chats'));
    console.log(`Total chats: ${chatsSnapshot.size}`);
    
    let foundTestChat = false;
    chatsSnapshot.forEach(chatDoc => {
      const data = chatDoc.data();
      console.log(`Chat ${chatDoc.id}:`, {
        participants: data.participants,
        participantRoles: data.participantRoles,
        isTestChat: chatDoc.id === testChatId
      });
      
      if (chatDoc.id === testChatId) {
        foundTestChat = true;
        
        // Test the filtering logic from ManageChats
        const adminIsParticipant = data.participants?.includes(currentUser.uid);
        const hasAdminRole = data.participantRoles?.includes('admin');
        const isAdminChat = adminIsParticipant && hasAdminRole;
        
        console.log('ManageChats filtering test:', {
          adminIsParticipant,
          hasAdminRole,
          isAdminChat,
          shouldShowInManageChats: isAdminChat ? '✅ YES' : '❌ NO'
        });
      }
    });
    
    if (foundTestChat) {
      console.log('✅ Test chat found and should appear in ManageChats!');
    } else {
      console.log('❌ Test chat not found');
    }
    
    console.log('\n🎯 SUMMARY:');
    console.log('✅ Admin user ready');
    console.log('✅ Test user created');
    console.log('✅ Test chat created');
    console.log('✅ Test message added');
    console.log('');
    console.log('🔄 Now refresh ManageChats page and check if test chat appears!');
    
    return {
      adminId: currentUser.uid,
      testUserId,
      testChatId,
      success: true
    };
    
  } catch (error) {
    console.error('❌ Error in chat test:', error);
    return { success: false, error };
  }
}

// Export for global use
window.testChatSystem = testChatSystem;

console.log('🧪 Chat test script loaded');
console.log('📋 Run: testChatSystem()');
