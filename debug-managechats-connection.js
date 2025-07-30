// 🔍 DEBUG MANAGECHATS DATABASE CONNECTION
// Paste dan jalankan di browser console untuk debug

async function debugManageChatsConnection() {
  console.log('🔍 DEBUGGING MANAGECHATS DATABASE CONNECTION');
  console.log('==============================================\n');
  
  try {
    // Get Firebase
    const auth = window.firebaseAuth || window.auth;
    const db = window.db || window.firebaseDb;
    const { collection, getDocs, query, where, doc, getDoc } = 
          window.firebaseFirestore || await import('firebase/firestore');
    
    if (!auth?.currentUser || !db) {
      console.error('❌ Firebase not ready or user not logged in');
      return;
    }
    
    const currentUser = auth.currentUser;
    console.log('👤 Current user (admin):', {
      uid: currentUser.uid,
      email: currentUser.email
    });
    
    // 1. Check if current user is admin
    console.log('\n📋 1. CHECKING ADMIN STATUS:');
    const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
    if (userDoc.exists()) {
      const userData = userDoc.data();
      console.log('✅ User data found:', {
        email: userData.email,
        role: userData.role,
        displayName: userData.displayName
      });
      
      if (userData.role !== 'admin') {
        console.log('❌ User is NOT admin! Role:', userData.role);
        return;
      } else {
        console.log('✅ User is admin');
      }
    } else {
      console.log('❌ User document not found in /users collection');
      return;
    }
    
    // 2. Check ALL chats in database
    console.log('\n📋 2. CHECKING ALL CHATS IN DATABASE:');
    const allChatsSnapshot = await getDocs(collection(db, 'chats'));
    console.log(`💬 Total chats in database: ${allChatsSnapshot.size}`);
    
    if (allChatsSnapshot.size === 0) {
      console.log('❌ NO CHATS FOUND in database!');
      console.log('💡 Create some test chats first');
      return;
    }
    
    let adminChatCount = 0;
    let validAdminChatCount = 0;
    
    for (const chatDoc of allChatsSnapshot.docs) {
      const chatData = chatDoc.data();
      console.log(`\n💬 Chat ${chatDoc.id}:`, {
        participants: chatData.participants,
        participantRoles: chatData.participantRoles,
        lastMessage: chatData.lastMessage?.substring(0, 50),
        lastTimestamp: chatData.lastTimestamp?.toDate?.()
      });
      
      // Check if admin is participant
      const adminIsParticipant = chatData.participants?.includes(currentUser.uid);
      console.log(`   Admin is participant: ${adminIsParticipant}`);
      
      if (adminIsParticipant) {
        adminChatCount++;
        
        // Check if has admin role
        const hasAdminRole = chatData.participantRoles?.includes('admin');
        console.log(`   Has admin role: ${hasAdminRole}`);
        
        // Check ManageChats filtering logic
        const isAdminChat = adminIsParticipant && hasAdminRole;
        console.log(`   Passes ManageChats filter: ${isAdminChat ? '✅' : '❌'}`);
        
        if (isAdminChat) {
          validAdminChatCount++;
          
          // Find other user
          const otherUserId = chatData.participants?.find(id => id !== currentUser.uid);
          console.log(`   Other user ID: ${otherUserId}`);
          
          if (otherUserId) {
            // Check if other user exists
            const otherUserDoc = await getDoc(doc(db, 'users', otherUserId));
            if (otherUserDoc.exists()) {
              const otherUserData = otherUserDoc.data();
              console.log(`   Other user data: ${otherUserData.email} (${otherUserData.role})`);
            } else {
              console.log(`   ❌ Other user document not found: ${otherUserId}`);
            }
            
            // Check messages in this chat
            const messagesSnapshot = await getDocs(collection(db, 'chats', chatDoc.id, 'messages'));
            console.log(`   📝 Messages count: ${messagesSnapshot.size}`);
            
            if (messagesSnapshot.size > 0) {
              let unseenFromUser = 0;
              messagesSnapshot.forEach(msgDoc => {
                const msgData = msgDoc.data();
                console.log(`      Message: "${msgData.content?.substring(0, 30)}..." from ${msgData.senderId === currentUser.uid ? 'ADMIN' : 'USER'} (seen: ${msgData.seen})`);
                
                if (msgData.senderId !== currentUser.uid && !msgData.seen) {
                  unseenFromUser++;
                }
              });
              console.log(`   🔔 Unseen messages from user: ${unseenFromUser}`);
            }
          }
        }
      }
    }
    
    // 3. Test ManageChats query directly
    console.log('\n📋 3. TESTING MANAGECHATS QUERY:');
    console.log(`Found ${adminChatCount} chats where admin is participant`);
    console.log(`Found ${validAdminChatCount} chats that pass ManageChats filter`);
    
    // Replicate exact ManageChats query
    const chatsRef = collection(db, 'chats');
    const q = query(
      chatsRef,
      where('participants', 'array-contains', currentUser.uid)
    );
    
    const manageChatsSnapshot = await getDocs(q);
    console.log(`\n🔍 ManageChats query result: ${manageChatsSnapshot.size} chats`);
    
    let shouldAppearInManageChats = 0;
    manageChatsSnapshot.forEach(chatDoc => {
      const chatData = chatDoc.data();
      
      // Apply same filtering logic as ManageChats
      const adminIsParticipant = chatData.participants?.includes(currentUser.uid);
      const hasAdminRole = chatData.participantRoles?.includes('admin');
      const isAdminChat = adminIsParticipant && hasAdminRole;
      
      if (isAdminChat) {
        const otherUserId = chatData.participants?.find(id => id !== currentUser.uid);
        if (otherUserId) {
          shouldAppearInManageChats++;
          console.log(`✅ Should appear: Chat ${chatDoc.id} with user ${otherUserId}`);
        }
      } else {
        console.log(`❌ Filtered out: Chat ${chatDoc.id} (adminIsParticipant: ${adminIsParticipant}, hasAdminRole: ${hasAdminRole})`);
      }
    });
    
    // 4. Summary and recommendations
    console.log('\n🎯 SUMMARY:');
    console.log(`Total chats in database: ${allChatsSnapshot.size}`);
    console.log(`Chats with admin as participant: ${adminChatCount}`);
    console.log(`Chats that pass ManageChats filter: ${validAdminChatCount}`);
    console.log(`Should appear in ManageChats: ${shouldAppearInManageChats}`);
    
    if (shouldAppearInManageChats === 0) {
      console.log('\n❌ PROBLEM: No chats should appear in ManageChats');
      console.log('💡 POSSIBLE CAUSES:');
      console.log('   1. Chat participants array doesn\'t include admin ID');
      console.log('   2. Chat participantRoles array doesn\'t include "admin"');
      console.log('   3. Other user documents are missing from /users collection');
      
      // Detailed analysis of first chat
      if (allChatsSnapshot.size > 0) {
        const firstChat = allChatsSnapshot.docs[0];
        const firstChatData = firstChat.data();
        console.log('\n🔬 DETAILED ANALYSIS OF FIRST CHAT:');
        console.log('Chat ID:', firstChat.id);
        console.log('Participants:', firstChatData.participants);
        console.log('Expected admin ID:', currentUser.uid);
        console.log('Admin in participants?', firstChatData.participants?.includes(currentUser.uid));
        console.log('ParticipantRoles:', firstChatData.participantRoles);
        console.log('Has admin role?', firstChatData.participantRoles?.includes('admin'));
      }
    } else {
      console.log('\n✅ SUCCESS: Chats should appear in ManageChats');
      console.log('💡 If not appearing, check:');
      console.log('   1. ManageChats component loading');
      console.log('   2. Real-time listener working');
      console.log('   3. Component state updates');
    }
    
    return {
      totalChats: allChatsSnapshot.size,
      adminChats: adminChatCount,
      validChats: validAdminChatCount,
      shouldAppear: shouldAppearInManageChats
    };
    
  } catch (error) {
    console.error('❌ Debug error:', error);
    console.log('\n💡 Try:');
    console.log('1. Refresh the page and try again');
    console.log('2. Check Firebase Console for data structure');
    console.log('3. Verify Firestore security rules');
  }
}

// Also create a simple chat creator for testing
async function createSimpleTestChat() {
  console.log('🧪 Creating simple test chat...');
  
  try {
    const auth = window.firebaseAuth || window.auth;
    const db = window.db || window.firebaseDb;
    const { collection, doc, setDoc, serverTimestamp } = 
          window.firebaseFirestore || await import('firebase/firestore');
    
    const currentUser = auth.currentUser;
    const testUserId = 'simple-test-' + Date.now();
    
    // Create test user
    await setDoc(doc(db, 'users', testUserId), {
      email: 'simpletest@example.com',
      displayName: 'Simple Test User',
      role: 'student',
      createdAt: serverTimestamp()
    });
    
    // Create chat with EXACT structure expected by ManageChats
    const chatRef = doc(collection(db, 'chats'));
    await setDoc(chatRef, {
      participants: [currentUser.uid, testUserId], // Admin first, then user
      participantRoles: ['admin', 'student'], // Roles in same order
      lastMessage: 'Simple test message',
      lastTimestamp: serverTimestamp(),
      createdAt: serverTimestamp()
    });
    
    // Add a message
    await setDoc(doc(collection(db, 'chats', chatRef.id, 'messages')), {
      senderId: testUserId,
      senderName: 'Simple Test User',
      senderRole: 'student',
      content: 'Hello admin! This is a simple test message.',
      timestamp: serverTimestamp(),
      seen: false
    });
    
    console.log('✅ Simple test chat created:', {
      chatId: chatRef.id,
      adminId: currentUser.uid,
      testUserId: testUserId
    });
    
    return chatRef.id;
    
  } catch (error) {
    console.error('❌ Error creating test chat:', error);
  }
}

// Export functions
window.debugManageChatsConnection = debugManageChatsConnection;
window.createSimpleTestChat = createSimpleTestChat;

console.log('🔍 ManageChats debug tools loaded');
console.log('📋 Available functions:');
console.log('  - debugManageChatsConnection() // Full analysis');
console.log('  - createSimpleTestChat() // Create test data');
