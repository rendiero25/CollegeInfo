// COMPLETE CHAT SYSTEM DIAGNOSIS - Jalankan di browser console
// This script will diagnose the complete chat system

async function diagnoseChatSystem() {
  try {
    console.log('🔍 STARTING COMPLETE CHAT SYSTEM DIAGNOSIS...\n');
    
    // Get Firebase instances
    const auth = window.firebaseAuth || window.auth;
    const db = window.db || window.firebaseDb;
    
    if (!auth || !db) {
      console.error('❌ Firebase not initialized. Make sure you are on the app page.');
      return;
    }
    
    const currentUser = auth.currentUser;
    if (!currentUser) {
      console.error('❌ No user logged in. Please login first.');
      return;
    }
    
    console.log('👤 Current User:', {
      uid: currentUser.uid,
      email: currentUser.email
    });
    
    // Import Firebase functions
    const { collection, getDocs, query, where, doc, getDoc } = await import('firebase/firestore');
    
    // 1. Check if current user is admin
    console.log('\n📋 1. CHECKING USER ROLE...');
    const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
    const userData = userDoc.exists() ? userDoc.data() : null;
    const userRole = userData?.role || 'unknown';
    
    console.log(`   User Role: ${userRole}`);
    console.log(`   Is Admin: ${userRole === 'admin' ? 'YES ✅' : 'NO ❌'}`);
    
    if (userData) {
      console.log('   User Data:', {
        displayName: userData.displayName,
        email: userData.email,
        role: userData.role,
        createdAt: userData.createdAt?.toDate?.() || 'Unknown'
      });
    } else {
      console.log('   ❌ User document not found in /users collection');
    }
    
    // 2. Check admin users in database
    console.log('\n👑 2. CHECKING ADMIN USERS...');
    const adminQuery = query(collection(db, 'users'), where('role', '==', 'admin'));
    const adminSnapshot = await getDocs(adminQuery);
    
    console.log(`   Total admin users: ${adminSnapshot.size}`);
    
    if (adminSnapshot.size === 0) {
      console.error('   ❌ NO ADMIN USERS FOUND!');
      console.log('   💡 This is likely the problem - ChatWidget cannot find admin to create chat with');
      console.log('   💡 Solution: Make sure at least one user has role="admin" in /users collection');
    } else {
      console.log('   ✅ Admin users found:');
      adminSnapshot.forEach((doc, index) => {
        const data = doc.data();
        console.log(`     ${index + 1}. ${data.email} (ID: ${doc.id})`);
      });
    }
    
    // 3. Check all chats in database
    console.log('\n💬 3. CHECKING CHATS COLLECTION...');
    const chatsSnapshot = await getDocs(collection(db, 'chats'));
    console.log(`   Total chats: ${chatsSnapshot.size}`);
    
    if (chatsSnapshot.size === 0) {
      console.log('   📭 No chats found');
      console.log('   💡 This could be normal if no user has initiated chat yet');
      console.log('   💡 Try logging in as a student/parent and send a message via ChatWidget');
    } else {
      console.log('   📝 Analyzing each chat:');
      
      let adminChatsCount = 0;
      let currentUserChatsCount = 0;
      
      chatsSnapshot.forEach((chatDoc, index) => {
        const chatData = chatDoc.data();
        console.log(`\n     Chat ${index + 1}: ${chatDoc.id}`);
        console.log(`       Participants: ${JSON.stringify(chatData.participants)}`);
        console.log(`       Participant Roles: ${JSON.stringify(chatData.participantRoles)}`);
        console.log(`       Last Message: "${chatData.lastMessage || 'No message'}"`);
        console.log(`       Created: ${chatData.createdAt?.toDate?.() || 'Unknown'}`);
        
        // Check if current user is participant
        const isCurrentUserParticipant = chatData.participants?.includes(currentUser.uid);
        console.log(`       Current User Participant: ${isCurrentUserParticipant ? 'YES ✅' : 'NO ❌'}`);
        
        // Check if chat involves admin
        const hasAdminRole = chatData.participantRoles?.includes('admin');
        const hasAdminParticipant = chatData.participants?.some(p => 
          adminSnapshot.docs.some(adminDoc => adminDoc.id === p)
        );
        console.log(`       Has Admin Role: ${hasAdminRole ? 'YES ✅' : 'NO ❌'}`);
        console.log(`       Has Admin Participant: ${hasAdminParticipant ? 'YES ✅' : 'NO ❌'}`);
        
        if (hasAdminRole || hasAdminParticipant) {
          adminChatsCount++;
        }
        
        if (isCurrentUserParticipant) {
          currentUserChatsCount++;
        }
      });
      
      console.log(`\n   📊 SUMMARY:`);
      console.log(`     Total admin chats: ${adminChatsCount}`);
      console.log(`     Current user chats: ${currentUserChatsCount}`);
    }
    
    // 4. Test ManageChats logic if user is admin
    if (userRole === 'admin') {
      console.log('\n🔧 4. TESTING MANAGECHATS LOGIC...');
      
      const adminChatsQuery = query(
        collection(db, 'chats'),
        where('participants', 'array-contains', currentUser.uid)
      );
      
      const adminChatsSnapshot = await getDocs(adminChatsQuery);
      console.log(`   Chats where admin is participant: ${adminChatsSnapshot.size}`);
      
      let validAdminChats = 0;
      adminChatsSnapshot.forEach((chatDoc) => {
        const chatData = chatDoc.data();
        const adminIsParticipant = chatData.participants?.includes(currentUser.uid);
        const hasAdminRole = chatData.participantRoles?.includes('admin');
        const isValidAdminChat = adminIsParticipant && hasAdminRole;
        
        console.log(`     Chat ${chatDoc.id}:`);
        console.log(`       Admin is participant: ${adminIsParticipant}`);
        console.log(`       Has admin role: ${hasAdminRole}`);
        console.log(`       Should show in ManageChats: ${isValidAdminChat ? 'YES ✅' : 'NO ❌'}`);
        
        if (isValidAdminChat) {
          validAdminChats++;
        }
      });
      
      console.log(`   📊 Valid admin chats that should show: ${validAdminChats}`);
      
      if (validAdminChats === 0) {
        console.log('\n   💡 SOLUTION FOR ADMIN:');
        console.log('     1. No valid admin chats found');
        console.log('     2. Login as student/parent and send message to create chat');
        console.log('     3. Or run createTestChat() function below');
      }
    }
    
    // 5. Provide solutions based on findings
    console.log('\n🎯 5. SOLUTIONS & NEXT STEPS:');
    
    if (adminSnapshot.size === 0) {
      console.log('   🚨 CRITICAL: No admin users found');
      console.log('   ✅ Fix: Create admin user by running create-admin-user.js');
    }
    
    if (chatsSnapshot.size === 0) {
      console.log('   📝 No chats exist yet');
      console.log('   ✅ Fix: Have a user send message via ChatWidget to create first chat');
    }
    
    if (userRole === 'admin' && chatsSnapshot.size > 0) {
      console.log('   🔧 If ManageChats still shows no chats:');
      console.log('     1. Check browser console for onSnapshot errors');
      console.log('     2. Verify Firestore security rules allow admin access');
      console.log('     3. Check React component state updates');
    }
    
    console.log('\n✅ DIAGNOSIS COMPLETE');
    
  } catch (error) {
    console.error('❌ Error during diagnosis:', error);
  }
}

// Function to create test chat for testing
async function createTestChat() {
  try {
    console.log('🧪 CREATING TEST CHAT...');
    
    const auth = window.firebaseAuth || window.auth;
    const db = window.db || window.firebaseDb;
    const currentUser = auth.currentUser;
    
    if (!currentUser) {
      console.error('❌ No user logged in');
      return;
    }
    
    const { collection, doc, setDoc, serverTimestamp, query, where, getDocs, limit } = await import('firebase/firestore');
    
    // Find admin user
    const adminQuery = query(collection(db, 'users'), where('role', '==', 'admin'), limit(1));
    const adminSnapshot = await getDocs(adminQuery);
    
    if (adminSnapshot.empty) {
      console.error('❌ No admin user found. Run create-admin-user.js first.');
      return;
    }
    
    const adminId = adminSnapshot.docs[0].id;
    const testUserId = 'test-user-' + Date.now();
    
    // Create test user
    await setDoc(doc(db, 'users', testUserId), {
      email: 'testuser@example.com',
      displayName: 'Test User',
      role: 'student',
      createdAt: serverTimestamp()
    });
    console.log('✅ Created test user:', testUserId);
    
    // Create chat
    const chatRef = doc(collection(db, 'chats'));
    await setDoc(chatRef, {
      participants: [adminId, testUserId],
      participantRoles: ['admin', 'student'],
      lastMessage: 'Test message from user to admin',
      lastTimestamp: serverTimestamp(),
      createdAt: serverTimestamp()
    });
    console.log('✅ Created test chat:', chatRef.id);
    
    // Add test message
    await setDoc(doc(collection(db, 'chats', chatRef.id, 'messages')), {
      senderId: testUserId,
      senderName: 'Test User',
      senderRole: 'student',
      content: 'Hello admin! This is a test message. Can you see this in ManageChats?',
      timestamp: serverTimestamp(),
      seen: false
    });
    console.log('✅ Added test message');
    
    console.log('\n🎉 TEST CHAT CREATED SUCCESSFULLY!');
    console.log('   Admin should now see this chat in ManageChats');
    console.log('   Refresh the page if needed');
    
  } catch (error) {
    console.error('❌ Error creating test chat:', error);
  }
}

// Run diagnosis automatically
diagnoseChatSystem();

// Instructions for user
console.log('\n📖 AVAILABLE FUNCTIONS:');
console.log('   diagnoseChatSystem() - Run complete diagnosis again');
console.log('   createTestChat() - Create test chat for testing');
