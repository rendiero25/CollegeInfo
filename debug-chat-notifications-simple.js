// 🔧 SIMPLE CHAT NOTIFICATION DEBUG SCRIPT
// Copy-paste ke browser console untuk debug chat notifications

window.debugChatNotifications = async function() {
    console.log('🔧 DEBUGGING CHAT NOTIFICATIONS');
    console.log('================================');
    
    try {
        // Check if we can access Firebase
        const { auth, db } = await import('./src/firebase/config.js');
        const { collection, query, where, getDocs, onSnapshot } = await import('firebase/firestore');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ User not logged in. Please login first.');
            return;
        }
        
        console.log('👤 Current user:', currentUser.uid, currentUser.email);
        
        // Check chats for current user
        const chatsRef = collection(db, 'chats');
        const chatsQuery = query(chatsRef, where('participants', 'array-contains', currentUser.uid));
        
        console.log('🔍 Querying chats...');
        const chatsSnapshot = await getDocs(chatsQuery);
        
        console.log(`📊 Found ${chatsSnapshot.size} chats for current user`);
        
        if (chatsSnapshot.size === 0) {
            console.log('⚠️ No chats found. Please:');
            console.log('1. Open ChatWidget by clicking chat button');
            console.log('2. Send a message to admin');
            console.log('3. Ask admin to reply');
            return;
        }
        
        // Analyze each chat
        chatsSnapshot.forEach((doc, index) => {
            const chatData = doc.data();
            console.log(`\n📋 Chat ${index + 1} (${doc.id}):`);
            console.log('   Participants:', chatData.participants);
            console.log('   Last Message:', chatData.lastMessage);
            console.log('   Last Timestamp:', chatData.lastTimestamp);
            
            // Check if this chat would generate a notification
            const lastMessage = chatData.lastMessage;
            if (lastMessage && lastMessage.senderId !== currentUser.uid) {
                if (!lastMessage.readBy?.includes(currentUser.uid)) {
                    console.log('   🔔 THIS CHAT SHOULD CREATE A NOTIFICATION');
                    console.log(`   Title: "New message from ${lastMessage.senderName || 'Admin'}"`);
                    console.log(`   Message: "${lastMessage.text || 'New message received'}"`);
                } else {
                    console.log('   ✅ Chat message already read');
                }
            } else {
                console.log('   ⚪ No notification needed (your own message)');
            }
        });
        
        // Test real-time listener
        console.log('\n👂 Setting up real-time listener...');
        const unsubscribe = onSnapshot(chatsQuery, (snapshot) => {
            console.log('🔄 REAL-TIME UPDATE DETECTED!');
            console.log('   Changed docs:', snapshot.docChanges().length);
            
            snapshot.docChanges().forEach((change) => {
                if (change.type === 'modified') {
                    console.log('   📝 Chat modified:', change.doc.id);
                    const data = change.doc.data();
                    console.log('   New last message:', data.lastMessage);
                }
            });
        });
        
        console.log('✅ Real-time listener setup complete');
        console.log('💡 Test: Ask admin to send you a message');
        console.log('💡 You should see real-time update above');
        
        // Store cleanup function
        window.stopChatDebug = unsubscribe;
        
        return unsubscribe;
        
    } catch (error) {
        console.error('❌ Debug error:', error);
    }
};

console.log('💡 Chat notification debug script loaded');
console.log('💡 Run: debugChatNotifications()');
