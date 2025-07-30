// 🔧 DEBUG MANAGECHATS NO LOOP - Test chat system without infinite loops
// Paste this in browser console while on ManageChats page

async function debugManageChatsConnection() {
  console.log('🔍 DEBUG: ManageChats Connection Analysis');
  console.log('========================================\n');
  
  try {
    // Get Firebase instances
    const auth = window.firebaseAuth || window.auth;
    const db = window.db || window.firebaseDb;
    const { collection, getDocs, doc, getDoc, query, where, setDoc, serverTimestamp } = 
          await import('firebase/firestore');
    
    if (!auth?.currentUser || !db) {
      console.error('❌ Firebase not ready or user not logged in');
      return;
    }
    
    const currentUser = auth.currentUser;
    const adminId = currentUser.uid;
    
    console.log('👑 Current Admin ID:', adminId);
    console.log('📧 Admin Email:', currentUser.email);
    
    // 1. Verify admin user document exists
    console.log('\n🔍 1. VERIFYING ADMIN USER DOCUMENT...');
    const adminUserDoc = await getDoc(doc(db, 'users', adminId));
    if (adminUserDoc.exists()) {
      const adminData = adminUserDoc.data();
      console.log('✅ Admin user found:', {
        email: adminData.email,
        role: adminData.role,
        displayName: adminData.displayName
      });
      
      if (adminData.role !== 'admin') {
        console.log('🔧 Updating user role to admin...');
        await setDoc(doc(db, 'users', adminId), {
          ...adminData,
          role: 'admin'
        }, { merge: true });
        console.log('✅ Admin role updated');
      }
    } else {
      console.log('🔧 Creating admin user document...');
      await setDoc(doc(db, 'users', adminId), {
        email: currentUser.email,
        displayName: currentUser.displayName || 'Admin',
        role: 'admin',
        createdAt: serverTimestamp()
      });
      console.log('✅ Admin user document created');
    }
    
    // 2. Check all chats in database
    console.log('\n🔍 2. CHECKING ALL CHATS IN DATABASE...');
    const allChatsSnapshot = await getDocs(collection(db, 'chats'));
    console.log(`📊 Total chats in database: ${allChatsSnapshot.size}`);
    
    if (allChatsSnapshot.size === 0) {
      console.log('❌ NO CHATS FOUND in database!');
      console.log('🧪 Creating test chat for debugging...');
      
      // Create test user and chat
      const testUserId = 'test-user-' + Date.now();
      await setDoc(doc(db, 'users', testUserId), {
        email: 'testuser@example.com',
        displayName: 'Test User',
        role: 'student',
        createdAt: serverTimestamp()
      });
      
      // Create chat with proper structure
      const chatRef = doc(collection(db, 'chats'));
      await setDoc(chatRef, {
        participants: [adminId, testUserId],
        participantRoles: ['admin', 'student'],
        lastMessage: 'Hello admin! This is a test message from user.',
        lastTimestamp: serverTimestamp(),
        createdAt: serverTimestamp()
      });
      
      // Add test message
      await setDoc(doc(collection(db, 'chats', chatRef.id, 'messages')), {
        senderId: testUserId,
        senderName: 'Test User',
        senderRole: 'student',
        content: 'Hello admin! Can you see this message in ManageChats?',
        timestamp: serverTimestamp(),
        seen: false
      });
      
      console.log('✅ Test chat created:', {
        chatId: chatRef.id,
        participants: [adminId, testUserId],
        roles: ['admin', 'student']
      });
      
      console.log('🔄 Refresh the page to see the test chat!');
      return;
    }
    
    // 3. Analyze existing chats
    console.log('\n🔍 3. ANALYZING EXISTING CHATS...');
    let adminChatCount = 0;
    let validAdminChats = 0;
    
    for (const chatDoc of allChatsSnapshot.docs) {
      const chatData = chatDoc.data();
      console.log(`\n💬 Chat ${chatDoc.id}:`, {
        participants: chatData.participants,
        participantRoles: chatData.participantRoles,
        lastMessage: chatData.lastMessage?.substring(0, 50) + '...',
        lastTimestamp: chatData.lastTimestamp?.toDate?.()
      });
      
      // Check if admin is participant
      const adminIsParticipant = chatData.participants?.includes(adminId);
      console.log(`   Admin is participant: ${adminIsParticipant ? '✅' : '❌'}`);
      
      if (adminIsParticipant) {
        adminChatCount++;
        
        // Check if has admin role
        const hasAdminRole = chatData.participantRoles?.includes('admin');
        console.log(`   Has admin role: ${hasAdminRole ? '✅' : '❌'}`);
        
        // Check ManageChats filtering logic
        const isValidAdminChat = adminIsParticipant && hasAdminRole;
        console.log(`   Passes ManageChats filter: ${isValidAdminChat ? '✅' : '❌'}`);
        
        if (isValidAdminChat) {
          validAdminChats++;
          
          // Find other user
          const otherUserId = chatData.participants?.find(id => id !== adminId);
          console.log(`   Other user ID: ${otherUserId}`);
          
          if (otherUserId) {
            // Check if other user exists
            const otherUserDoc = await getDoc(doc(db, 'users', otherUserId));
            if (otherUserDoc.exists()) {
              const otherUserData = otherUserDoc.data();
              console.log(`   Other user: ${otherUserData.email} (${otherUserData.role})`);
            } else {
              console.log(`   ❌ Other user document missing: ${otherUserId}`);
            }
            
            // Check messages
            const messagesSnapshot = await getDocs(collection(db, 'chats', chatDoc.id, 'messages'));
            console.log(`   Messages count: ${messagesSnapshot.size}`);
            
            if (messagesSnapshot.size > 0) {
              let unseenCount = 0;
              messagesSnapshot.forEach(msgDoc => {
                const msgData = msgDoc.data();
                if (msgData.senderId !== adminId && !msgData.seen) {
                  unseenCount++;
                }
              });
              console.log(`   Unseen messages from user: ${unseenCount}`);
            }
          }
        } else {
          console.log(`   ❌ Why not valid:`);
          if (!adminIsParticipant) console.log(`      - Admin not in participants`);
          if (!hasAdminRole) console.log(`      - Missing admin role in participantRoles`);
        }
      }
    }
    
    console.log(`\n🎯 SUMMARY:`);
    console.log(`Total chats: ${allChatsSnapshot.size}`);
    console.log(`Chats with admin as participant: ${adminChatCount}`);
    console.log(`Valid admin chats (should appear): ${validAdminChats}`);
    
    if (validAdminChats === 0) {
      console.log('❌ ISSUE: No valid admin chats found');
      console.log('💡 Solutions:');
      console.log('   1. Create chats with proper structure');
      console.log('   2. Ensure participantRoles includes "admin"');
      console.log('   3. Check Firestore security rules');
    } else {
      console.log('✅ Valid admin chats exist!');
      console.log('💡 If not showing in UI:');
      console.log('   1. Check React component state');
      console.log('   2. Check console for rendering errors');
      console.log('   3. Verify onSnapshot listener is working');
    }
    
    // 4. Test ManageChats query directly
    console.log('\n🔍 4. TESTING MANAGECHATS QUERY...');
    const manageChatsQuery = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', adminId)
    );
    
    const manageChatsSnapshot = await getDocs(manageChatsQuery);
    console.log(`Query result: ${manageChatsSnapshot.size} chats found`);
    
    if (manageChatsSnapshot.size !== validAdminChats) {
      console.log('⚠️ WARNING: Query result differs from manual analysis');
      console.log('   This could indicate Firestore indexing or security rule issues');
    }
    
    return {
      totalChats: allChatsSnapshot.size,
      adminChats: adminChatCount,
      validAdminChats: validAdminChats,
      queryResult: manageChatsSnapshot.size
    };
    
  } catch (error) {
    console.error('❌ Debug error:', error);
    console.log('💡 Common issues:');
    console.log('   1. Firestore security rules blocking access');
    console.log('   2. Missing Firebase indexes');
    console.log('   3. Network connectivity issues');
  }
}

// Auto-run and export
console.log('🔧 ManageChats Debug Script Loaded');
console.log('📋 Run: debugManageChatsConnection()');
window.debugManageChatsConnection = debugManageChatsConnection;
