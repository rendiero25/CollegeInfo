// 🔍 INSTANT DEBUGGING SCRIPT - ManageChats Problem
// Copy paste di browser console saat di halaman admin

async function debugManageChatsConnection() {
  console.log('🔍 DEBUGGING: ManageChats Connection to Database');
  console.log('================================================\n');
  
  try {
    // Get Firebase instances
    const auth = window.firebaseAuth || window.auth;
    const db = window.db || window.firebaseDb;
    const { collection, getDocs, query, where } = 
          await import('firebase/firestore');
    
    if (!auth.currentUser || !db) {
      console.error('❌ Firebase not ready or user not logged in');
      return;
    }
    
    const currentUser = auth.currentUser;
    console.log('👤 Current Admin User:', {
      uid: currentUser.uid,
      email: currentUser.email,
      displayName: currentUser.displayName
    });
    
    // 1. Check if current user is admin in database
    console.log('\n🔍 1. CHECKING ADMIN STATUS IN DATABASE:');
    const usersSnapshot = await getDocs(collection(db, 'users'));
    let currentUserData = null;
    let allAdmins = [];
    
    usersSnapshot.forEach(doc => {
      const userData = doc.data();
      if (doc.id === currentUser.uid) {
        currentUserData = userData;
      }
      if (userData.role === 'admin') {
        allAdmins.push({
          id: doc.id,
          email: userData.email,
          role: userData.role
        });
      }
    });
    
    console.log('Current user in database:', currentUserData);
    console.log('All admin users in database:', allAdmins);
    
    if (!currentUserData) {
      console.log('❌ PROBLEM: Current user not found in /users collection');
      console.log('💡 SOLUTION: Create user document with role="admin"');
      return;
    }
    
    if (currentUserData.role !== 'admin') {
      console.log('❌ PROBLEM: Current user role is not "admin"');
      console.log('💡 SOLUTION: Update user role to "admin"');
      return;
    }
    
    console.log('✅ Current user is admin in database');
    
    // 2. Check all chats in database
    console.log('\n🔍 2. CHECKING ALL CHATS IN DATABASE:');
    const allChatsSnapshot = await getDocs(collection(db, 'chats'));
    console.log(`Total chats in database: ${allChatsSnapshot.size}`);
    
    if (allChatsSnapshot.size === 0) {
      console.log('❌ PROBLEM: No chats exist in database');
      console.log('💡 SOLUTION: Create test chat using script below');
      return;
    }
    
    // 3. Analyze each chat for admin participation
    console.log('\n🔍 3. ANALYZING CHATS FOR ADMIN PARTICIPATION:');
    let adminChatsFound = 0;
    
    allChatsSnapshot.forEach(doc => {
      const chatData = doc.data();
      console.log(`\nChat ${doc.id}:`, {
        participants: chatData.participants,
        participantRoles: chatData.participantRoles,
        lastMessage: chatData.lastMessage?.substring(0, 30) + '...'
      });
      
      // Check if current admin should see this chat
      const adminInParticipants = chatData.participants?.includes(currentUser.uid);
      const hasAdminRole = chatData.participantRoles?.includes('admin');
      const shouldShowInManageChats = adminInParticipants && hasAdminRole;
      
      console.log(`  Analysis:`, {
        adminInParticipants,
        hasAdminRole,
        shouldShowInManageChats: shouldShowInManageChats ? '✅ YES' : '❌ NO'
      });
      
      if (shouldShowInManageChats) {
        adminChatsFound++;
      }
    });
    
    console.log(`\n📊 RESULTS:`);
    console.log(`Total chats: ${allChatsSnapshot.size}`);
    console.log(`Admin chats that should show: ${adminChatsFound}`);
    
    // 4. Test ManageChats query directly
    console.log('\n🔍 4. TESTING MANAGECHATS QUERY:');
    const chatsRef = collection(db, 'chats');
    const q = query(chatsRef, where('participants', 'array-contains', currentUser.uid));
    const queryResult = await getDocs(q);
    
    console.log(`ManageChats query result: ${queryResult.size} chats found`);
    
    if (queryResult.size === 0 && allChatsSnapshot.size > 0) {
      console.log('❌ PROBLEM: Query returns 0 but chats exist');
      console.log('   Possible causes:');
      console.log('   1. Admin ID in participants array is different');
      console.log('   2. Firestore security rules blocking access');
      console.log('   3. Index not created for array-contains query');
    }
    
    // 5. Recommendations
    console.log('\n🎯 RECOMMENDATIONS:');
    
    if (adminChatsFound === 0) {
      console.log('🔧 CREATE TEST CHAT:');
      console.log('Run this function: createTestChatForAdmin()');
    } else if (queryResult.size === 0) {
      console.log('🔧 FIRESTORE RULES ISSUE:');
      console.log('Check Firebase Console > Firestore > Rules');
      console.log('Make sure admin can read chats collection');
    } else {
      console.log('✅ System should work! Check ManageChats component rendering');
    }
    
  } catch (error) {
    console.error('❌ Debug error:', error);
  }
}

// Export functions to global scope
window.debugManageChatsConnection = debugManageChatsConnection;

console.log('🔍 ManageChats Debug Script Loaded');
console.log('📋 Run: debugManageChatsConnection()');
