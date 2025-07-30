// 🧪 TEST FIREBASE CHAT PERMISSIONS
// Run this in browser console after deploying new security rules

async function testChatPermissions() {
    console.log('🧪 TESTING: Firebase Chat Permissions');
    console.log('=====================================\n');
    
    try {
        // Check if Firebase is ready
        const auth = window.firebaseAuth || window.auth;
        const db = window.db || window.firebaseDb;
        const { collection, getDocs, doc, updateDoc, addDoc, serverTimestamp } = 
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
        
        // Test 2: Try to mark a message as seen (simulate the error scenario)
        console.log('\n🔍 Test 2: Testing message seen update...');
        
        // Find the first chat with messages
        const chatsSnapshot = await getDocs(collection(db, 'chats'));
        if (chatsSnapshot.empty) {
            console.log('⚠️ No chats found to test with');
        } else {
            const firstChat = chatsSnapshot.docs[0];
            const chatId = firstChat.id;
            const chatData = firstChat.data();
            
            console.log('📋 Testing with chat:', chatId);
            console.log('📋 Chat participants:', chatData.participants);
            console.log('📋 Current user in participants:', chatData.participants?.includes(currentUser.uid));
            
            // Check if user is participant
            if (chatData.participants?.includes(currentUser.uid)) {
                // Try to get messages in this chat
                const messagesRef = collection(db, 'chats', chatId, 'messages');
                const messagesSnapshot = await getDocs(messagesRef);
                
                console.log('📝 Messages in chat:', messagesSnapshot.size);
                
                if (!messagesSnapshot.empty) {
                    // Find a message not sent by current user
                    const otherMessage = messagesSnapshot.docs.find(doc => 
                        doc.data().senderId !== currentUser.uid
                    );
                    
                    if (otherMessage) {
                        console.log('📝 Testing seen update on message:', otherMessage.id);
                        
                        try {
                            const messageRef = doc(db, 'chats', chatId, 'messages', otherMessage.id);
                            await updateDoc(messageRef, { seen: true });
                            console.log('✅ SUCCESS: Message marked as seen!');
                            console.log('🎉 Permission error is FIXED!');
                        } catch (error) {
                            console.error('❌ FAILED: Error marking message as seen:', error.code, error.message);
                            console.error('🚨 Security rules still need to be deployed!');
                        }
                    } else {
                        console.log('⚠️ No messages from other users to test with');
                    }
                } else {
                    console.log('⚠️ No messages in this chat to test with');
                }
            } else {
                console.log('⚠️ Current user is not a participant in this chat');
            }
        }
        
        console.log('\n🎯 SUMMARY:');
        console.log('If you see "SUCCESS: Message marked as seen!" - the fix is working!');
        console.log('If you see "FAILED: Error marking message as seen" - deploy the rules first.');
        
    } catch (error) {
        console.error('❌ Error testing permissions:', error);
    }
}

// Auto-run message
console.log('🧪 Chat Permissions Test Script Loaded');
console.log('Run testChatPermissions() to verify rules are working');
console.log('💡 Deploy security rules first if you see permission errors');
