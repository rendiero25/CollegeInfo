// 🔔 TEST UNIFIED CHAT NOTIFICATIONS IN NOTIFICATION DROPDOWN
// Paste di browser console untuk test apakah chat notifications muncul real-time

window.testUnifiedChatNotifications = async function() {
    console.log('🔔 TESTING UNIFIED CHAT NOTIFICATIONS');
    console.log('====================================');
    
    try {
        // Import Firebase modules
        const { auth, db } = await import('./src/firebase/config.js');
        const { collection, query, where, getDocs, onSnapshot, orderBy, limit } = await import('firebase/firestore');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.error('❌ Please login first');
            return;
        }
        
        console.log('👤 Testing with user:', currentUser.uid);
        console.log('📧 Email:', currentUser.email);
        
        // Test 1: Check if NotificationDropdown is using unified system
        console.log('\n🔍 Test 1: Checking NotificationDropdown in Header...');
        const notificationBell = document.querySelector('[data-testid="notification-bell"], .relative .p-2');
        if (notificationBell) {
            console.log('✅ Found unified notification bell in header');
            const badge = notificationBell.querySelector('.bg-red-500');
            if (badge) {
                console.log(`🔴 Notification badge shows: ${badge.textContent}`);
            } else {
                console.log('⚪ No notification badge visible (no unread notifications)');
            }
        } else {
            console.log('❌ Could not find notification bell in header');
        }
        
        // Test 2: Check for chats in database
        console.log('\n🔍 Test 2: Checking Chat Data in Database...');
        
        // Check for chats involving current user
        const chatsRef = collection(db, 'chats');
        const chatsQuery = query(chatsRef, where('participants', 'array-contains', currentUser.uid));
        const chatsSnapshot = await getDocs(chatsQuery);
        
        console.log(`📊 Found ${chatsSnapshot.size} chat(s) for current user`);
        
        if (chatsSnapshot.size > 0) {
            console.log('\n📋 Chat Details:');
            chatsSnapshot.forEach((doc, index) => {
                const chatData = doc.data();
                console.log(`  ${index + 1}. Chat ID: ${doc.id}`);
                console.log(`     Participants: ${chatData.participants}`);
                console.log(`     Last Message: "${chatData.lastMessage?.text || chatData.lastMessage || 'No message'}"`);
                console.log(`     Last Timestamp: ${chatData.lastTimestamp?.toDate?.() || chatData.lastTimestamp}`);
            });
        } else {
            console.log('⚠️ No chats found. Create a chat using ChatWidget first.');
        }
        
        // Test 3: Listen to real-time chat notifications (simulate NotificationDropdown logic)
        console.log('\n🔍 Test 3: Testing Real-time Chat Notification Logic...');
        
        if (chatsSnapshot.size > 0) {
            const testQuery = query(
                chatsRef,
                where('participants', 'array-contains', currentUser.uid),
                orderBy('lastTimestamp', 'desc'),
                limit(10)
            );
            
            console.log('👂 Setting up real-time listener...');
            
            const unsubscribe = onSnapshot(testQuery, (snapshot) => {
                console.log('🔄 Real-time update triggered!');
                const chatNotifs = [];
                
                snapshot.forEach((doc) => {
                    const chatData = doc.data();
                    const lastMessage = chatData.lastMessage;
                    
                    console.log('🔍 Analyzing chat:', doc.id, {
                        lastMessage: lastMessage,
                        senderId: lastMessage?.senderId,
                        currentUserId: currentUser.uid
                    });
                    
                    // Only show as notification if last message is not from current user and is unread
                    if (lastMessage && 
                        lastMessage.senderId !== currentUser.uid &&
                        !lastMessage.readBy?.includes(currentUser.uid)) {
                        
                        console.log('✅ Would create chat notification for:', doc.id);
                        chatNotifs.push({
                            id: `chat_${doc.id}`,
                            type: 'chat_message',
                            title: `New message from ${lastMessage.senderName || 'Admin'}`,
                            message: lastMessage.text || 'New message received',
                            createdAt: lastMessage.timestamp,
                            read: false
                        });
                    } else {
                        console.log('❌ No notification needed for chat:', doc.id, {
                            reason: !lastMessage ? 'No last message' :
                                   lastMessage.senderId === currentUser.uid ? 'Message from current user' :
                                   lastMessage.readBy?.includes(currentUser.uid) ? 'Already read' : 'Unknown'
                        });
                    }
                });
                
                console.log(`🔔 Total chat notifications that would show: ${chatNotifs.length}`);
                if (chatNotifs.length > 0) {
                    console.log('📋 Chat notifications:');
                    chatNotifs.forEach((notif, index) => {
                        console.log(`  ${index + 1}. ${notif.title}: ${notif.message}`);
                    });
                }
            });
            
            console.log('✅ Real-time listener setup complete');
            console.log('💡 Try sending a message from admin to see real-time notifications');
            console.log('💡 To stop listener, run: unsubscribe()');
            
            // Store unsubscribe function globally for manual cleanup
            window.stopChatNotificationTest = unsubscribe;
            
        } else {
            console.log('⚠️ Cannot test real-time notifications without existing chats');
        }
        
        // Test 4: Simulate notification click
        console.log('\n🔍 Test 4: Testing Notification Click Behavior...');
        console.log('💡 Click the notification bell to open dropdown and see if chat notifications appear');
        console.log('💡 Chat notifications should have orange chat icon and "Open Chat" button');
        
    } catch (error) {
        console.error('❌ Error testing unified chat notifications:', error);
    }
};

// Auto-run test
console.log('🚀 Chat notification test script loaded');
console.log('💡 Run: testUnifiedChatNotifications()');
