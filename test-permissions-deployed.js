// 🧪 TEST CHAT PERMISSIONS AFTER DEPLOYMENT
// Run this in browser console to verify Firebase rules are working

async function testChatPermissions() {
    console.log('🧪 TESTING: Chat Permissions After Rule Deployment');
    console.log('================================================\n');
    
    try {
        // Check if Firebase is ready
        const auth = window.firebaseAuth || window.auth;
        const db = window.db || window.firebaseDb;
        const { collection, getDocs, doc, updateDoc, query, where, limit } = 
              await import('firebase/firestore');
        
        if (!auth.currentUser || !db) {
            console.error('❌ Firebase not ready or user not logged in');
            return;
        }
        
        const currentUser = auth.currentUser;
        console.log('👤 Current User:', currentUser.uid);
        
        // Test 1: Read chats collection
        console.log('\n🔍 Test 1: Reading chats collection...');
        try {
            const chatsRef = collection(db, 'chats');
            const chatsSnapshot = await getDocs(chatsRef);
            console.log('✅ Successfully read chats:', chatsSnapshot.size, 'chats found');
        } catch (error) {
            console.error('❌ Error reading chats:', error.code, error.message);
        }
        
        // Test 2: Find user's chat and test message seen update
        console.log('\n🔍 Test 2: Testing message seen update...');
        
        try {
            // Find chats where user is participant
            const chatsRef = collection(db, 'chats');
            const userChatsQuery = query(
                chatsRef,
                where('participants', 'array-contains', currentUser.uid),
                limit(1)
            );
            
            const userChatsSnapshot = await getDocs(userChatsQuery);
            
            if (userChatsSnapshot.empty) {
                console.log('⚠️ No chats found for current user');
                console.log('💡 Create a chat first using ChatWidget');
                return;
            }
            
            const firstChat = userChatsSnapshot.docs[0];
            const chatId = firstChat.id;
            const chatData = firstChat.data();
            
            console.log('📋 Testing with chat:', chatId);
            console.log('📋 Chat participants:', chatData.participants);
            
            // Get messages in this chat
            const messagesRef = collection(db, 'chats', chatId, 'messages');
            const messagesSnapshot = await getDocs(messagesRef);
            
            console.log('📝 Messages in chat:', messagesSnapshot.size);
            
            if (!messagesSnapshot.empty) {
                // Find a message not sent by current user
                const otherMessage = messagesSnapshot.docs.find(doc => 
                    doc.data().senderId !== currentUser.uid && doc.data().seen === false
                );
                
                if (otherMessage) {
                    console.log('📝 Testing seen update on message:', otherMessage.id);
                    console.log('📝 Message data:', {
                        senderId: otherMessage.data().senderId,
                        seen: otherMessage.data().seen,
                        content: otherMessage.data().content?.substring(0, 50)
                    });
                    
                    try {
                        const messageRef = doc(db, 'chats', chatId, 'messages', otherMessage.id);
                        await updateDoc(messageRef, { seen: true });
                        
                        console.log('✅ SUCCESS: Message marked as seen!');
                        console.log('🎉 Permission error is FIXED!');
                        console.log('🎯 Firebase security rules are working correctly!');
                        
                        return true;
                        
                    } catch (error) {
                        console.error('❌ FAILED: Error marking message as seen:', error.code, error.message);
                        console.error('🚨 Security rules are NOT deployed or incorrect!');
                        
                        console.log('\n💡 SOLUTION:');
                        console.log('1. Go to Firebase Console > Firestore > Rules');
                        console.log('2. Copy content from COMPLETE_FIREBASE_RULES.txt');
                        console.log('3. Paste and click "Publish"');
                        console.log('4. Wait 2-3 minutes for deployment');
                        
                        return false;
                    }
                } else {
                    console.log('⚠️ No unseen messages from other users to test with');
                    console.log('💡 Ask admin to send a message first');
                }
            } else {
                console.log('⚠️ No messages in this chat to test with');
                console.log('💡 Send some messages in the chat first');
            }
        } catch (error) {
            console.error('❌ Error in permission test:', error);
        }
        
    } catch (error) {
        console.error('❌ Error testing permissions:', error);
    }
}

// Auto-run test
console.log('🧪 Chat Permissions Test Script Loaded');
console.log('Run testChatPermissions() to verify deployment');

// Also test basic Firebase connection
if (window.firebaseAuth && window.db) {
    console.log('✅ Firebase is connected and ready');
} else {
    console.log('❌ Firebase not properly initialized');
}
