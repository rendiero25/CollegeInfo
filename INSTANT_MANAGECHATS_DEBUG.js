// 🔧 MANAGECHATS INSTANT DEBUG - Paste in Browser Console
// Run this on ManageChats page to diagnose connection issues

console.log('🚀 Starting ManageChats Database Debug...');

(async function instantDebug() {
  try {
    // Get Firebase instances
    const auth = window.firebaseAuth || window.auth;
    const db = window.db || window.firebaseDb;
    
    console.log('🔍 Checking Firebase instances...');
    console.log('   Auth:', !!auth);
    console.log('   Database:', !!db);
    console.log('   Current User:', !!auth?.currentUser);
    
    if (!auth?.currentUser) {
      console.error('❌ No authenticated user found!');
      console.log('💡 Please login as admin first');
      return;
    }
    
    const adminId = auth.currentUser.uid;
    const adminEmail = auth.currentUser.email;
    console.log('👑 Admin Info:');
    console.log('   ID:', adminId);
    console.log('   Email:', adminEmail);
    
    // Import Firebase functions
    console.log('📦 Loading Firestore functions...');
    const { collection, getDocs, query, where } = await import('firebase/firestore');
    
    // Check database connection
    console.log('🔗 Testing database connection...');
    const testRef = collection(db, 'chats');
    
    // Get all chats first
    console.log('📊 Fetching all chats...');
    const allChatsSnapshot = await getDocs(testRef);
    console.log(`   Total chats in database: ${allChatsSnapshot.size}`);
    
    if (allChatsSnapshot.size === 0) {
      console.warn('⚠️ No chats exist in database!');
      console.log('💡 Create a test chat first with ChatWidget');
      return;
    }
    
    // Show all chats for reference
    console.log('\n📋 ALL CHATS IN DATABASE:');
    allChatsSnapshot.forEach((doc, index) => {
      const data = doc.data();
      console.log(`   ${index + 1}. ${doc.id}:`);
      console.log(`      Participants: ${JSON.stringify(data.participants)}`);
      console.log(`      Roles: ${JSON.stringify(data.participantRoles)}`);
      console.log(`      Last Message: "${data.lastMessage}"`);
    });
    
    // Query admin-specific chats
    console.log('\n🔍 Querying chats for admin...');
    const adminQuery = query(testRef, where('participants', 'array-contains', adminId));
    const adminChatsSnapshot = await getDocs(adminQuery);
    console.log(`   Chats containing admin: ${adminChatsSnapshot.size}`);
    
    if (adminChatsSnapshot.size === 0) {
      console.error('❌ CRITICAL ISSUE: No chats found for admin!');
      console.log('🔍 Possible causes:');
      console.log('   1. Admin ID in auth differs from database');
      console.log('   2. Chats were created with different admin ID');
      console.log('   3. participants array format is incorrect');
      console.log('\n💡 Check if any chat participants contain parts of admin ID:');
      
      allChatsSnapshot.forEach((doc) => {
        const data = doc.data();
        const participants = data.participants || [];
        participants.forEach(p => {
          if (p && p.includes && (p.includes(adminId.slice(0, 10)) || adminId.includes(p.slice(0, 10)))) {
            console.log(`   🔍 Potential match in ${doc.id}: ${p}`);
          }
        });
      });
      return;
    }
    
    // Analyze admin chats
    console.log('\n✅ ADMIN CHATS ANALYSIS:');
    let shouldShowCount = 0;
    
    adminChatsSnapshot.forEach((doc, index) => {
      const data = doc.data();
      console.log(`\n📝 Chat ${index + 1}: ${doc.id}`);
      console.log(`   Participants: ${JSON.stringify(data.participants)}`);
      console.log(`   Roles: ${JSON.stringify(data.participantRoles)}`);
      console.log(`   Last Message: "${data.lastMessage}"`);
      console.log(`   Created: ${data.createdAt?.toDate?.() || data.createdAt}`);
      
      // Test ManageChats filtering logic
      const adminIsParticipant = data.participants?.includes(adminId);
      const hasAdminRole = data.participantRoles?.includes('admin');
      const shouldShow = adminIsParticipant && hasAdminRole;
      
      console.log(`   🔍 Filtering Analysis:`);
      console.log(`      Admin in participants: ${adminIsParticipant}`);
      console.log(`      Has admin role: ${hasAdminRole}`);
      console.log(`      🎯 SHOULD SHOW IN MANAGECHATS: ${shouldShow ? '✅ YES' : '❌ NO'}`);
      
      if (shouldShow) shouldShowCount++;
      
      if (!shouldShow) {
        console.log(`   ❌ WHY NOT SHOWING:`);
        if (!adminIsParticipant) console.log(`      - Admin not in participants array`);
        if (!hasAdminRole) console.log(`      - participantRoles missing 'admin'`);
      }
    });
    
    console.log(`\n🎯 FINAL RESULT: ${shouldShowCount} chats should appear in ManageChats`);
    
    if (shouldShowCount === 0) {
      console.error('❌ PROBLEM: No chats should appear (filtering issue)');
    } else {
      console.log('✅ EXPECTED: Chats should appear in ManageChats');
      console.log('💡 If not showing, check:');
      console.log('   1. React component state updates');
      console.log('   2. onSnapshot listener working');
      console.log('   3. Component rendering logic');
    }
    
    // Test messages subcollection for first chat
    if (adminChatsSnapshot.size > 0) {
      console.log('\n📨 Testing messages subcollection...');
      const firstChat = adminChatsSnapshot.docs[0];
      const messagesRef = collection(db, 'chats', firstChat.id, 'messages');
      const messagesSnapshot = await getDocs(messagesRef);
      console.log(`   Messages in first chat: ${messagesSnapshot.size}`);
      
      if (messagesSnapshot.size > 0) {
        console.log('   ✅ Messages subcollection accessible');
      } else {
        console.log('   ⚠️ No messages found in subcollection');
      }
    }
    
  } catch (error) {
    console.error('❌ Debug error:', error);
    console.log('🔍 Error details:', error.message);
    
    if (error.code) {
      console.log('Firebase error code:', error.code);
      if (error.code.includes('permission')) {
        console.log('💡 This looks like a Firestore security rules issue');
      }
    }
  }
})();

console.log('⏳ Debug analysis running...');
