const admin = require('firebase-admin');

// Initialize Firebase Admin (make sure to set your service account key)
const serviceAccount = {
  // Add your Firebase service account key here
  // For debugging purposes, you might need to configure this
};

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    // Or use: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

async function debugChatStructure() {
  console.log('🔍 DEBUG: Analyzing chat structure...\n');
  
  try {
    // 1. Check all users and their roles
    console.log('📋 1. CHECKING USER ROLES:');
    const usersSnapshot = await db.collection('users').get();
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
    
    console.log('👨‍💼 Admin users found:', adminUsers.length);
    adminUsers.forEach(admin => {
      console.log(`  - ${admin.email} (${admin.id}) - Role: ${admin.role}`);
    });
    
    console.log('👥 Regular users found:', regularUsers.length);
    regularUsers.slice(0, 3).forEach(user => {
      console.log(`  - ${user.email} (${user.id}) - Role: ${user.role || 'undefined'}`);
    });
    
    // 2. Check all chats
    console.log('\n📋 2. CHECKING CHAT DOCUMENTS:');
    const chatsSnapshot = await db.collection('chats').get();
    console.log(`💬 Total chats found: ${chatsSnapshot.size}`);
    
    if (chatsSnapshot.size === 0) {
      console.log('❌ NO CHATS FOUND! This means users haven\'t created any chats yet.');
      console.log('💡 Try creating a chat as a user first, then check admin dashboard.');
      return;
    }
    
    // Analyze each chat
    for (const chatDoc of chatsSnapshot.docs) {
      const chatData = chatDoc.data();
      console.log(`\n💬 Chat ID: ${chatDoc.id}`);
      console.log(`   Participants: ${JSON.stringify(chatData.participants)}`);
      console.log(`   Participant Roles: ${JSON.stringify(chatData.participantRoles)}`);
      console.log(`   Last Message: "${chatData.lastMessage || 'No messages'}"`);
      console.log(`   Created At: ${chatData.createdAt?.toDate?.() || 'Unknown'}`);
      
      // Check if this is a valid admin chat
      const hasAdmin = chatData.participantRoles?.includes('admin') || 
                      chatData.participants?.some(p => p.includes('admin'));
      console.log(`   ✅ Has Admin: ${hasAdmin}`);
      
      // Check messages in this chat
      const messagesSnapshot = await db.collection('chats').doc(chatDoc.id).collection('messages').get();
      console.log(`   📝 Messages count: ${messagesSnapshot.size}`);
      
      if (messagesSnapshot.size > 0) {
        console.log('   📝 Recent messages:');
        messagesSnapshot.docs.slice(0, 3).forEach(msgDoc => {
          const msgData = msgDoc.data();
          console.log(`     - ${msgData.senderRole || 'unknown'}: "${msgData.content}" (seen: ${msgData.seen})`);
        });
      }
    }
    
    // 3. Recommendations
    console.log('\n🎯 3. RECOMMENDATIONS:');
    
    if (adminUsers.length === 0) {
      console.log('❌ No admin users found! Make sure you have users with role="admin"');
    }
    
    if (chatsSnapshot.size === 0) {
      console.log('❌ No chats found! Users need to create chats first via ChatWidget');
    } else {
      console.log('✅ Chats exist. Check ManageChats component filtering logic.');
    }
    
  } catch (error) {
    console.error('❌ Error during debug:', error);
    console.log('\n💡 Alternative: Check Firebase Console directly:');
    console.log('   1. Go to Firebase Console > Firestore Database');
    console.log('   2. Check /users collection for admin role');
    console.log('   3. Check /chats collection for existing chats');
    console.log('   4. Check /chats/{chatId}/messages for messages');
  }
}

// Alternative simple check for browser console
function browserDebugCode() {
  return `
// 🔍 PASTE THIS IN BROWSER CONSOLE TO DEBUG CHAT SYSTEM:

(async function debugChatSystem() {
  console.log('🔍 Starting chat system debug...');
  
  // Check if Firebase is available
  if (typeof window.db === 'undefined') {
    console.error('❌ Firebase db not available. Make sure you are on a page with Firebase initialized.');
    return;
  }
  
  const { collection, getDocs, query } = window.firestore || {};
  if (!collection || !getDocs) {
    console.error('❌ Firestore functions not available');
    return;
  }
  
  try {
    // Check users
    console.log('👥 Checking users...');
    const usersSnapshot = await getDocs(collection(window.db, 'users'));
    console.log(\`Found \${usersSnapshot.size} users\`);
    
    let adminCount = 0;
    usersSnapshot.forEach(doc => {
      const userData = doc.data();
      if (userData.role === 'admin') {
        adminCount++;
        console.log(\`👨‍💼 Admin found: \${userData.email} (\${doc.id})\`);
      }
    });
    console.log(\`Total admins: \${adminCount}\`);
    
    // Check chats
    console.log('💬 Checking chats...');
    const chatsSnapshot = await getDocs(collection(window.db, 'chats'));
    console.log(\`Found \${chatsSnapshot.size} chats\`);
    
    chatsSnapshot.forEach(doc => {
      const chatData = doc.data();
      console.log(\`💬 Chat \${doc.id}:\`, {
        participants: chatData.participants,
        participantRoles: chatData.participantRoles,
        lastMessage: chatData.lastMessage
      });
    });
    
  } catch (error) {
    console.error('❌ Debug error:', error);
  }
})();
`;
}

console.log('🚀 Starting chat structure debug...');
console.log('📋 If running in Node.js environment:');
debugChatStructure();

console.log('\n📋 If running in browser, copy this code to console:');
console.log(browserDebugCode());
