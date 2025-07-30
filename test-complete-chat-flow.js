// 🧪 COMPLETE CHAT FLOW TEST
// Test lengkap dari user create chat → admin menerima chat

async function testCompleteUserToAdminFlow() {
  console.log('🧪 TESTING COMPLETE USER-TO-ADMIN CHAT FLOW');
  console.log('=' .repeat(60));
  
  try {
    const auth = window.firebaseAuth || window.auth;
    const db = window.db || window.firebaseDb;
    const { 
      collection, doc, setDoc, getDocs, getDoc, query, where, 
      serverTimestamp, limit 
    } = await import('firebase/firestore');
    
    if (!auth?.currentUser || !db) {
      console.error('❌ Firebase not ready or user not logged in');
      return;
    }
    
    const currentUser = auth.currentUser;
    console.log('👤 Testing with current user:', currentUser.email);
    
    // STEP 1: Ensure admin user exists
    console.log('\n🔧 STEP 1: ENSURING ADMIN USER EXISTS...');
    const adminUserRef = doc(db, 'users', currentUser.uid);
    await setDoc(adminUserRef, {
      email: currentUser.email,
      displayName: currentUser.displayName || 'Admin User',
      role: 'admin',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true });
    console.log('✅ Admin user created/updated');
    
    // STEP 2: Create test regular user
    console.log('\n🧪 STEP 2: CREATING TEST REGULAR USER...');
    const testUserId = 'test-user-' + Date.now();
    const testUserRef = doc(db, 'users', testUserId);
    await setDoc(testUserRef, {
      email: 'testuser@example.com',
      displayName: 'Test User',
      role: 'student',
      createdAt: serverTimestamp()
    });
    console.log('✅ Test user created:', testUserId);
    
    // STEP 3: Simulate ChatWidget admin detection
    console.log('\n🔍 STEP 3: TESTING CHATWIDGET ADMIN DETECTION...');
    const usersRef = collection(db, 'users');
    const adminQuery = query(usersRef, where('role', '==', 'admin'), limit(1));
    const adminSnapshot = await getDocs(adminQuery);
    
    if (adminSnapshot.empty) {
      console.log('❌ ChatWidget would NOT find admin user');
      console.log('🚨 This is the root cause - no admin user exists');
      return;
    } else {
      const firstAdmin = adminSnapshot.docs[0];
      const adminData = firstAdmin.data();
      console.log('✅ ChatWidget found admin:', {
        id: firstAdmin.id,
        email: adminData.email,
        role: adminData.role
      });
    }
    
    // STEP 4: Create chat (simulate user creating chat)
    console.log('\n💬 STEP 4: CREATING CHAT (USER → ADMIN)...');
    const adminId = adminSnapshot.docs[0].id;
    const chatRef = doc(collection(db, 'chats'));
    
    await setDoc(chatRef, {
      participants: [testUserId, adminId],
      participantRoles: ['student', 'admin'],
      lastMessage: 'Hello admin! This is a test message from user.',
      lastTimestamp: serverTimestamp(),
      createdAt: serverTimestamp()
    });
    
    const chatId = chatRef.id;
    console.log('✅ Chat created:', chatId);
    console.log('   Participants:', [testUserId, adminId]);
    console.log('   Roles:', ['student', 'admin']);
    
    // STEP 5: Add message from user to admin
    console.log('\n📝 STEP 5: ADDING MESSAGE FROM USER TO ADMIN...');
    const messageRef = doc(collection(db, 'chats', chatId, 'messages'));
    await setDoc(messageRef, {
      senderId: testUserId,
      senderName: 'Test User',
      senderRole: 'student',
      content: 'Hello admin! Can you see this message in ManageChats? Please reply if you can see this.',
      timestamp: serverTimestamp(),
      seen: false
    });
    console.log('✅ Message added from user to admin');
    
    // STEP 6: Test ManageChats detection logic
    console.log('\n🔍 STEP 6: TESTING MANAGECHATS DETECTION...');
    
    // Query chats where admin is participant (exactly like ManageChats does)
    const chatsQuery = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', adminId)
    );
    
    const chatsSnapshot = await getDocs(chatsQuery);
    console.log('🔍 ManageChats query result:', chatsSnapshot.size, 'chats found');
    
    let foundTestChat = false;
    chatsSnapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`   Chat ${doc.id}:`, {
        participants: data.participants,
        participantRoles: data.participantRoles,
        lastMessage: data.lastMessage
      });
      
      if (doc.id === chatId) {
        foundTestChat = true;
        
        // Apply ManageChats filtering logic
        const adminIsParticipant = data.participants?.includes(adminId);
        const hasAdminRole = data.participantRoles?.includes('admin');
        const isAdminChat = adminIsParticipant && hasAdminRole;
        
        console.log('   🎯 ManageChats filtering result:', {
          adminIsParticipant,
          hasAdminRole,
          isAdminChat,
          shouldShow: isAdminChat ? '✅ YES' : '❌ NO'
        });
      }
    });
    
    // STEP 7: Final verification
    console.log('\n🎯 STEP 7: FINAL VERIFICATION...');
    
    if (foundTestChat) {
      console.log('✅ SUCCESS: Test chat was found by ManageChats query');
      console.log('✅ Chat should appear in admin dashboard');
    } else {
      console.log('❌ FAILED: Test chat was NOT found by ManageChats query');
      console.log('🚨 There might be a Firebase security rules issue');
    }
    
    // Check unseen messages
    const messagesQuery = query(
      collection(db, 'chats', chatId, 'messages'),
      where('senderId', '==', testUserId),
      where('seen', '==', false)
    );
    
    const unseenSnapshot = await getDocs(messagesQuery);
    console.log('📬 Unseen messages from user:', unseenSnapshot.size);
    
    if (unseenSnapshot.size > 0) {
      console.log('✅ Chat should show UNREAD badge');
    }
    
    // STEP 8: Summary and next steps
    console.log('\n📋 SUMMARY:');
    console.log('=' .repeat(40));
    console.log('✅ Admin user exists:', adminId);
    console.log('✅ Test user created:', testUserId);
    console.log('✅ Chat created:', chatId);
    console.log('✅ Message sent from user to admin');
    console.log('✅ ManageChats query tested');
    
    console.log('\n🔄 NEXT STEPS:');
    console.log('1. Go to admin dashboard → ManageChats');
    console.log('2. Should see test chat with UNREAD badge');
    console.log('3. Click chat to open and reply');
    console.log('4. If not working, check Firebase security rules');
    
    return {
      success: true,
      adminId,
      testUserId,
      chatId,
      messageId: messageRef.id
    };
    
  } catch (error) {
    console.error('❌ Error in test:', error);
    return { success: false, error };
  }
}

// Export function
window.testCompleteUserToAdminFlow = testCompleteUserToAdminFlow;

console.log('🧪 Complete chat flow test script loaded');
console.log('📋 Run: testCompleteUserToAdminFlow()');
