// 🧪 DEBUG CHAT NAMES - Test untuk memverifikasi nama yang ditampilkan dalam chat notifications
// Copy dan paste script ini di browser console (F12) untuk test nama chat

console.log('🔧 ===== DEBUG CHAT NAMES SYSTEM =====');

// Test function untuk debug nama chat
window.debugChatNames = async function() {
    console.log('\n🧪 Testing Chat Names Display System...');
    
    try {
        // Get Firebase instances
        const auth = window.firebaseAuth || window.auth;
        const db = window.db || window.firebaseDb;
        const { collection, getDocs, query, where } = 
              await import('firebase/firestore');
        
        if (!auth?.currentUser || !db) {
            console.error('❌ Firebase not ready or user not logged in');
            return;
        }
        
        const currentUser = auth.currentUser;
        console.log('👤 Current User:', {
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName
        });
        
        // 1. Check current user's role
        const userDoc = await getDocs(query(collection(db, 'users'), where('__name__', '==', currentUser.uid)));
        let userRole = 'unknown';
        if (!userDoc.empty) {
            const userData = userDoc.docs[0].data();
            userRole = userData.role || 'student';
            console.log('✅ User role:', userRole);
            console.log('✅ User data:', {
                name: userData.name,
                displayName: userData.displayName,
                email: userData.email,
                role: userData.role
            });
        }
        
        // 2. Check all chats where user is participant
        console.log('\n📋 Checking Chat Notifications...');
        const chatsQuery = query(
            collection(db, 'chats'),
            where('participants', 'array-contains', currentUser.uid)
        );
        
        const chatsSnapshot = await getDocs(chatsQuery);
        console.log(`💬 Found ${chatsSnapshot.size} chats for user`);
        
        chatsSnapshot.forEach((doc, index) => {
            const chatData = doc.data();
            const lastMessage = chatData.lastMessage;
            
            console.log(`\n📋 Chat ${index + 1} (${doc.id}):`);
            console.log('   Participants:', chatData.participants);
            console.log('   Last Message:', lastMessage);
            
            if (lastMessage) {
                // Test nama yang akan ditampilkan
                let displayName = 'User';
                
                // Prioritas: actual name -> role-based name -> fallback
                if (lastMessage.senderName && lastMessage.senderName.trim() !== '') {
                    displayName = lastMessage.senderName;
                } else if (lastMessage.senderDisplayName && lastMessage.senderDisplayName.trim() !== '') {
                    displayName = lastMessage.senderDisplayName;
                } else {
                    // Fallback to role-based names
                    if (userRole === 'admin') {
                        if (lastMessage.senderRole === 'student') {
                            displayName = 'Student';
                        } else if (lastMessage.senderRole === 'parent') {
                            displayName = 'Parent';
                        } else {
                            displayName = 'User';
                        }
                    } else {
                        displayName = 'Admin';
                    }
                }
                
                console.log(`   🏷️ Will display as: "New message from ${displayName}"`);
                console.log('   📝 Message preview:', lastMessage.text?.substring(0, 50) + '...');
                
                // Check if notification would be shown
                const isFromCurrentUser = lastMessage.senderId === currentUser.uid;
                const hasRecentActivity = lastMessage.timestamp;
                
                if (!isFromCurrentUser && hasRecentActivity) {
                    console.log('   ✅ This chat WILL create a notification');
                } else {
                    console.log('   ⏭️ This chat will NOT create notification:', 
                               isFromCurrentUser ? 'From current user' : 'No recent activity');
                }
            } else {
                console.log('   ⚪ No last message');
            }
        });
        
        // 3. Test notification creation logic
        console.log('\n🔔 Testing Notification Creation Logic...');
        
        // Simulate notification for each sender type
        const testCases = [
            { senderName: 'John Doe', senderRole: 'student', expected: 'John Doe' },
            { senderName: '', senderRole: 'student', expected: 'Student' },
            { senderName: 'Jane Smith', senderRole: 'parent', expected: 'Jane Smith' },
            { senderName: '', senderRole: 'parent', expected: 'Parent' },
            { senderName: 'Admin User', senderRole: 'admin', expected: 'Admin User' },
            { senderName: '', senderRole: 'admin', expected: 'Admin' }
        ];
        
        testCases.forEach((testCase, index) => {
            let displayName = 'User';
            
            if (testCase.senderName && testCase.senderName.trim() !== '') {
                displayName = testCase.senderName;
            } else {
                if (userRole === 'admin') {
                    if (testCase.senderRole === 'student') {
                        displayName = 'Student';
                    } else if (testCase.senderRole === 'parent') {
                        displayName = 'Parent';
                    } else {
                        displayName = 'User';
                    }
                } else {
                    displayName = 'Admin';
                }
            }
            
            const status = displayName === testCase.expected ? '✅' : '❌';
            console.log(`   ${status} Test ${index + 1}: "${testCase.senderName}" (${testCase.senderRole}) → "${displayName}" (expected: "${testCase.expected}")`);
        });
        
        console.log('\n✅ Chat Names Debug Complete!');
        
    } catch (error) {
        console.error('❌ Error during chat names debug:', error);
    }
};

// Test function untuk simulasi real-time notifications
window.simulateNotification = function(senderName, senderRole, messageText) {
    console.log('\n🔔 Simulating Notification...');
    
    const userRole = 'admin'; // Change this based on current user
    let displayName = 'User';
    
    if (senderName && senderName.trim() !== '') {
        displayName = senderName;
    } else {
        if (userRole === 'admin') {
            if (senderRole === 'student') {
                displayName = 'Student';
            } else if (senderRole === 'parent') {
                displayName = 'Parent';
            } else {
                displayName = 'User';
            }
        } else {
            displayName = 'Admin';
        }
    }
    
    console.log(`📱 Notification: "New message from ${displayName}"`);
    console.log(`💬 Message: "${messageText}"`);
    console.log(`👤 Sender Info: ${senderName || 'No name'} (${senderRole})`);
};

console.log('🔧 Chat Names Debug Suite loaded!');
console.log('📋 Available commands:');
console.log('  - debugChatNames() - Analyze current chat names');
console.log('  - simulateNotification("John Doe", "student", "Hello") - Test notification display');

// Auto-run if on dashboard page
if (window.location.pathname.includes('dashboard')) {
    console.log('🎯 Detected dashboard page, running basic debug...');
    setTimeout(() => {
        debugChatNames();
    }, 2000);
}
