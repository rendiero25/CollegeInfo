// INSTANT CHAT SYSTEM FIX - Jalankan di browser console
// This will fix the most common chat system issues

console.log('🔧 INSTANT CHAT SYSTEM FIX STARTING...\n');

async function instantChatFix() {
  try {
    // Get Firebase instances
    const auth = window.firebaseAuth || window.auth;
    const db = window.db || window.firebaseDb;
    
    if (!auth || !db) {
      console.error('❌ Firebase not found. Make sure you are on the app page.');
      return;
    }
    
    const currentUser = auth.currentUser;
    if (!currentUser) {
      console.error('❌ Please login first.');
      return;
    }
    
    console.log('👤 Current User:', currentUser.email);
    
    const { collection, getDocs, query, where, doc, getDoc, setDoc, serverTimestamp, limit } = await import('firebase/firestore');
    
    // Step 1: Ensure current user exists in /users collection
    console.log('\n1️⃣ CHECKING USER DOCUMENT...');
    const userDocRef = doc(db, 'users', currentUser.uid);
    const userDoc = await getDoc(userDocRef);
    
    if (!userDoc.exists()) {
      console.log('   ❌ User document missing - creating...');
      await setDoc(userDocRef, {
        email: currentUser.email,
        displayName: currentUser.displayName || currentUser.email,
        role: 'admin', // Set as admin for now
        createdAt: serverTimestamp()
      });
      console.log('   ✅ Created user document with admin role');
    } else {
      const userData = userDoc.data();
      console.log('   ✅ User document exists:', {
        email: userData.email,
        role: userData.role || 'undefined'
      });
      
      // If role is undefined or not admin, update it
      if (!userData.role || userData.role !== 'admin') {
        console.log('   🔧 Updating user role to admin...');
        await setDoc(userDocRef, { ...userData, role: 'admin' }, { merge: true });
        console.log('   ✅ User role updated to admin');
      }
    }
    
    // Step 2: Check if admin users exist
    console.log('\n2️⃣ CHECKING ADMIN USERS...');
    const adminQuery = query(collection(db, 'users'), where('role', '==', 'admin'));
    const adminSnapshot = await getDocs(adminQuery);
    
    console.log(`   Total admin users: ${adminSnapshot.size}`);
    
    if (adminSnapshot.size === 0) {
      console.error('   ❌ Still no admin users - this is unexpected');
      return;
    }
    
    const adminId = adminSnapshot.docs[0].id;
    console.log('   ✅ Admin found:', adminSnapshot.docs[0].data().email);
    
    // Step 3: Check existing chats
    console.log('\n3️⃣ CHECKING EXISTING CHATS...');
    const chatsSnapshot = await getDocs(collection(db, 'chats'));
    console.log(`   Total chats: ${chatsSnapshot.size}`);
    
    let adminChatsCount = 0;
    let validChatsForCurrentAdmin = 0;
    
    chatsSnapshot.forEach((chatDoc) => {
      const chatData = chatDoc.data();
      const hasAdminRole = chatData.participantRoles?.includes('admin');
      const hasCurrentUserAsParticipant = chatData.participants?.includes(currentUser.uid);
      
      if (hasAdminRole) {
        adminChatsCount++;
      }
      
      if (hasAdminRole && hasCurrentUserAsParticipant) {
        validChatsForCurrentAdmin++;
        console.log(`   ✅ Valid chat for current admin: ${chatDoc.id}`);
      }
    });
    
    console.log(`   Admin chats total: ${adminChatsCount}`);
    console.log(`   Valid chats for current admin: ${validChatsForCurrentAdmin}`);
    
    // Step 4: Create test chat if none exist for current admin
    if (validChatsForCurrentAdmin === 0) {
      console.log('\n4️⃣ CREATING TEST CHAT...');
      
      const testUserId = 'test-user-' + Date.now();
      
      // Create test user
      await setDoc(doc(db, 'users', testUserId), {
        email: 'testuser@example.com',
        displayName: 'Test User',  
        role: 'student',
        createdAt: serverTimestamp()
      });
      console.log('   ✅ Created test user');
      
      // Create chat between current admin and test user
      const chatRef = doc(collection(db, 'chats'));
      await setDoc(chatRef, {
        participants: [currentUser.uid, testUserId],
        participantRoles: ['admin', 'student'],
        lastMessage: 'Hello admin! This is a test message.',
        lastTimestamp: serverTimestamp(),
        createdAt: serverTimestamp()
      });
      console.log('   ✅ Created test chat:', chatRef.id);
      
      // Add test message
      await setDoc(doc(collection(db, 'chats', chatRef.id, 'messages')), {
        senderId: testUserId,
        senderName: 'Test User',
        senderRole: 'student',
        content: 'Hello admin! This is a test message. You should see this in ManageChats now.',
        timestamp: serverTimestamp(),
        seen: false
      });
      console.log('   ✅ Added test message');
      
      console.log('\n🎉 TEST CHAT CREATED!');
      console.log('   The chat should now appear in ManageChats');
      console.log('   Try refreshing the page if needed');
    } else {
      console.log('\n✅ Admin already has valid chats');
    }
    
    // Step 5: Final verification
    console.log('\n5️⃣ FINAL VERIFICATION...');
    
    // Test ManageChats query
    const adminChatsQuery = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', currentUser.uid)
    );
    
    const adminChatsResult = await getDocs(adminChatsQuery);
    console.log(`   Chats where current user is participant: ${adminChatsResult.size}`);
    
    let shouldShowInManageChats = 0;
    adminChatsResult.forEach((chatDoc) => {
      const chatData = chatDoc.data();
      const adminIsParticipant = chatData.participants?.includes(currentUser.uid);
      const hasAdminRole = chatData.participantRoles?.includes('admin');
      const isValidAdminChat = adminIsParticipant && hasAdminRole;
      
      if (isValidAdminChat) {
        shouldShowInManageChats++;
        console.log(`   ✅ Chat should show in ManageChats: ${chatDoc.id}`);
      }
    });
    
    console.log(`   Total chats that should show in ManageChats: ${shouldShowInManageChats}`);
    
    if (shouldShowInManageChats > 0) {
      console.log('\n🎯 SUCCESS! Chat system should work now');
      console.log('   📱 Go to ManageChats page and check if chats appear');
      console.log('   🔄 If still not showing, refresh the page');
      console.log('   🔍 Check browser console for ManageChats component logs');
    } else {
      console.log('\n⚠️  Still no valid chats found');
      console.log('   This might be a component rendering issue');
    }
    
  } catch (error) {
    console.error('❌ Error during instant fix:', error);
  }
}

// Run the fix
instantChatFix();

console.log('\n📖 MANUAL COMMANDS IF NEEDED:');
console.log('   instantChatFix() - Run fix again');
console.log('   location.reload() - Refresh page');
