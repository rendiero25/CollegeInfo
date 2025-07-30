// 🔍 BROWSER DEBUG SCRIPT - Copy ke Console Browser
// Jalankan di halaman admin dashboard saat login sebagai admin

async function debugAdminChatSystem() {
  console.log('🔍 DEBUG: Admin Chat System Analysis');
  console.log('=====================================\n');
  
  try {
    // Import Firebase functions yang dibutuhkan
    const { collection, getDocs, query, where } = window.firebaseFirestore || 
                                                   await import('firebase/firestore');
    const db = window.db || window.firebaseDb;
    
    if (!db) {
      console.error('❌ Firebase database not found. Make sure you are on a page with Firebase initialized.');
      return;
    }
    
    console.log('✅ Firebase database found');
    
    // 1. Check current user (admin)
    const currentUser = window.auth?.currentUser || window.firebaseAuth?.currentUser;
    if (currentUser) {
      console.log('👨‍💼 Current User (Admin):', {
        uid: currentUser.uid,
        email: currentUser.email,
        displayName: currentUser.displayName
      });
    } else {
      console.log('❌ No current user found. Make sure you are logged in as admin.');
      return;
    }
    
    // 2. Check all users and identify admins
    console.log('\n📋 2. CHECKING ALL USERS:');
    const usersSnapshot = await getDocs(collection(db, 'users'));
    console.log(`Total users in database: ${usersSnapshot.size}`);
    
    const adminUsers = [];
    const regularUsers = [];
    
    usersSnapshot.forEach(doc => {
      const userData = doc.data();
      const userInfo = {
        id: doc.id,
        email: userData.email,
        role: userData.role,
        displayName: userData.displayName || userData.name
      };
      
      if (userData.role === 'admin') {
        adminUsers.push(userInfo);
      } else {
        regularUsers.push(userInfo);
      }
    });
    
    console.log(`👨‍💼 Admin users found: ${adminUsers.length}`);
    adminUsers.forEach(admin => {
      console.log(`  ✅ ${admin.email} (${admin.id})`);
    });
    
    console.log(`👥 Regular users found: ${regularUsers.length}`);
    regularUsers.slice(0, 5).forEach(user => {
      console.log(`  👤 ${user.email} - Role: ${user.role || 'undefined'}`);
    });
    
    // 3. Check all chats
    console.log('\n📋 3. CHECKING CHAT DOCUMENTS:');
    const chatsSnapshot = await getDocs(collection(db, 'chats'));
    console.log(`💬 Total chats in database: ${chatsSnapshot.size}`);
    
    if (chatsSnapshot.size === 0) {
      console.log('❌ NO CHATS FOUND!');
      console.log('💡 This means no user has created a chat yet.');
      console.log('💡 Try logging in as regular user and send a message via ChatWidget first.');
      return;
    }
    
    // 4. Analyze each chat for admin participation
    console.log('\n📋 4. ANALYZING CHATS FOR ADMIN PARTICIPATION:');
    let adminChatsCount = 0;
    
    for (const chatDoc of chatsSnapshot.docs) {
      const chatData = chatDoc.data();
      
      // Check if this chat involves admin
      const hasAdminRole = chatData.participantRoles?.includes('admin');
      const hasAdminId = chatData.participants?.includes(currentUser.uid);
      const hasAdminString = chatData.participants?.some(p => typeof p === 'string' && p.includes('admin'));
      
      const isAdminChat = hasAdminRole || hasAdminId || hasAdminString;
      
      console.log(`💬 Chat ${chatDoc.id}:`, {
        participants: chatData.participants,
        participantRoles: chatData.participantRoles,
        lastMessage: chatData.lastMessage?.substring(0, 50) + '...',
        hasAdminRole,
        hasAdminId,
        isAdminChat: isAdminChat ? '✅' : '❌'
      });
      
      if (isAdminChat) {
        adminChatsCount++;
        
        // Check messages in this admin chat
        const messagesSnapshot = await getDocs(collection(db, 'chats', chatDoc.id, 'messages'));
        console.log(`  📝 Messages: ${messagesSnapshot.size}`);
        
        if (messagesSnapshot.size > 0) {
          let unseenFromUsers = 0;
          messagesSnapshot.forEach(msgDoc => {
            const msgData = msgDoc.data();
            if (msgData.senderId !== currentUser.uid && !msgData.seen) {
              unseenFromUsers++;
            }
          });
          console.log(`  🔔 Unseen messages from users: ${unseenFromUsers}`);
        }
      }
    }
    
    console.log(`\n📊 SUMMARY:`);
    console.log(`Total chats: ${chatsSnapshot.size}`);
    console.log(`Admin chats: ${adminChatsCount}`);
    console.log(`Regular users: ${regularUsers.length}`);
    console.log(`Admin users: ${adminUsers.length}`);
    
    // 5. Check specific ManageChats filtering logic
    console.log('\n📋 5. TESTING MANAGECHATS FILTERING LOGIC:');
    
    const chatsForCurrentAdmin = [];
    chatsSnapshot.forEach(chatDoc => {
      const chatData = { id: chatDoc.id, ...chatDoc.data() };
      
      // Replicate ManageChats filtering logic
      const isAdminChat = chatData.participantRoles?.includes('admin') || 
                         chatData.participants?.some(p => p.includes('admin'));
      
      if (isAdminChat) {
        const otherUserId = chatData.participants?.find(id => 
          id !== currentUser.uid && !id.includes('admin')
        );
        
        if (otherUserId) {
          chatsForCurrentAdmin.push({
            chatId: chatDoc.id,
            otherUserId,
            participants: chatData.participants,
            participantRoles: chatData.participantRoles
          });
        }
      }
    });
    
    console.log(`🎯 Chats that should appear in ManageChats: ${chatsForCurrentAdmin.length}`);
    chatsForCurrentAdmin.forEach(chat => {
      console.log(`  ✅ Chat ${chat.chatId} with user ${chat.otherUserId}`);
    });
    
    // 6. Recommendations
    console.log('\n🎯 RECOMMENDATIONS:');
    
    if (adminUsers.length === 0) {
      console.log('❌ CRITICAL: No admin users found!');
      console.log('   💡 Make sure current user has role="admin" in Firestore');
    }
    
    if (chatsSnapshot.size === 0) {
      console.log('❌ CRITICAL: No chats exist!');
      console.log('   💡 Log in as regular user and create a chat first');
    } else if (adminChatsCount === 0) {
      console.log('❌ CRITICAL: No admin chats found!');
      console.log('   💡 Chats exist but none involve admin users');
      console.log('   💡 Check ChatWidget chat creation logic');
    } else if (chatsForCurrentAdmin.length === 0) {
      console.log('❌ CRITICAL: ManageChats filtering not working!');
      console.log('   💡 Admin chats exist but filtering logic fails');
    } else {
      console.log('✅ System looks good! Check ManageChats component rendering');
    }
    
  } catch (error) {
    console.error('❌ Debug error:', error);
    console.log('\n💡 ALTERNATIVE: Check manually in Firebase Console:');
    console.log('   1. Firebase Console > Firestore Database');
    console.log('   2. Check users collection for role="admin"');
    console.log('   3. Check chats collection structure');
    console.log('   4. Check messages subcollections');
  }
}

// Auto-run when script is loaded
console.log('🔍 Admin Chat Debug Script Loaded');
console.log('📋 Run: debugAdminChatSystem()');

// Export for manual execution
window.debugAdminChatSystem = debugAdminChatSystem;
