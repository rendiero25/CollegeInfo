// 🧪 TEST SCRIPT - Unified Chat Notifications in NotificationDropdown
// Run this in browser console to test the unified notification system

async function testUnifiedChatNotifications() {
    console.log('🧪 TESTING: Unified Chat Notifications System');
    console.log('=============================================\n');
    
    try {
        // Check if Firebase is ready
        const auth = window.firebaseAuth || window.auth;
        const db = window.db || window.firebaseDb;
        
        if (!auth.currentUser || !db) {
            console.error('❌ Firebase not ready or user not logged in');
            return;
        }
        
        const currentUser = auth.currentUser;
        console.log('👤 Current User:', {
            uid: currentUser.uid,
            email: currentUser.email
        });
        
        // Check current user role
        const { getDoc, doc } = await import('firebase/firestore');
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        const userRole = userDoc.exists() ? userDoc.data().role : 'student';
        
        console.log('👤 User Role:', userRole);
        
        // Test 1: Check if unified notification button exists (bell icon)
        console.log('\n🔍 Test 1: Checking Unified Notification System...');
        const bellButton = document.querySelector('button[title]:not([title="Chat Messages"])');
        const notificationBell = Array.from(document.querySelectorAll('button')).find(btn => {
            const svg = btn.querySelector('svg');
            return svg && svg.classList?.value?.includes('Bell') || btn.innerHTML.includes('bell');
        });
        
        if (notificationBell) {
            console.log('✅ Found unified notification bell button');
            
            // Check for notification badge
            const badge = notificationBell.querySelector('.bg-red-500');
            if (badge) {
                console.log('🔔 Notification badge present:', badge.textContent);
            } else {
                console.log('📭 No unread notifications in unified system');
            }
        } else {
            console.log('❌ Unified notification bell not found');
        }
        
        // Test 2: Check if old separate chat notification buttons are removed
        console.log('\n🔍 Test 2: Verifying Old Chat Notification Removal...');
        const oldChatButtons = document.querySelectorAll('button[title="Chat Messages"]');
        if (oldChatButtons.length === 0) {
            console.log('✅ Old separate chat notification buttons successfully removed');
        } else {
            console.log('❌ Found old chat notification buttons:', oldChatButtons.length);
            console.log('💡 These should be removed as notifications are now unified');
        }
        
        // Test 3: Check for chats in database
        console.log('\n🔍 Test 3: Checking Chat Data in Database...');
        const { collection, query, where, getDocs } = await import('firebase/firestore');
        
        // Check for chats involving current user
        const chatsRef = collection(db, 'chats');
        const chatsQuery = query(chatsRef, where('participants', 'array-contains', currentUser.uid));
        const chatsSnapshot = await getDocs(chatsQuery);
        
        console.log(`📊 Found ${chatsSnapshot.size} chat(s) for current user`);
        
        if (chatsSnapshot.size > 0) {
            chatsSnapshot.forEach((chatDoc, index) => {
                const chatData = chatDoc.data();
                console.log(`   Chat ${index + 1}: ${chatDoc.id}`);
                console.log(`     Participants: ${JSON.stringify(chatData.participants)}`);
                console.log(`     Last Message:`, chatData.lastMessage);
                
                // Check lastMessage structure
                if (chatData.lastMessage) {
                    if (typeof chatData.lastMessage === 'object') {
                        console.log('     ✅ LastMessage is object (correct format)');
                        console.log(`     Sender: ${chatData.lastMessage.senderId}`);
                        console.log(`     Text: "${chatData.lastMessage.text}"`);
                        console.log(`     ReadBy: ${JSON.stringify(chatData.lastMessage.readBy || [])}`);
                    } else {
                        console.log('     ❌ LastMessage is string (old format)');
                        console.log('     💡 Send a new message to update format');
                    }
                }
            });
        } else {
            console.log('💡 No chats found. Try using ChatWidget to create a chat first.');
        }
        
        // Test 4: Monitor real-time notifications
        console.log('\n🔍 Test 4: Monitoring Real-time Notifications...');
        
        if (notificationBell) {
            let previousBadgeText = notificationBell.querySelector('.bg-red-500')?.textContent || '0';
            console.log(`📊 Initial notification count: ${previousBadgeText}`);
            
            const monitorInterval = setInterval(() => {
                const currentBadge = notificationBell.querySelector('.bg-red-500');
                const currentBadgeText = currentBadge?.textContent || '0';
                
                if (currentBadgeText !== previousBadgeText) {
                    console.log(`🔔 NOTIFICATION CHANGE: ${previousBadgeText} → ${currentBadgeText}`);
                    console.log(`   Time: ${new Date().toLocaleTimeString()}`);
                    previousBadgeText = currentBadgeText;
                }
            }, 1000);
            
            // Stop monitoring after 2 minutes
            setTimeout(() => {
                clearInterval(monitorInterval);
                console.log('\n⏰ Monitoring stopped after 2 minutes');
            }, 120000);
            
            console.log('🕐 Monitoring real-time updates for 2 minutes...');
            console.log('📋 Instructions for testing:');
            console.log('   1. Ask someone to send you a chat message');
            console.log('   2. Watch for badge count changes in real-time');
            console.log('   3. Click the bell icon to open unified dropdown');
            console.log('   4. Verify chat notifications appear mixed with other notifications');
        }
        
        // Test 5: Test notification dropdown content
        console.log('\n🔍 Test 5: Testing Notification Dropdown...');
        const testDropdown = () => {
            if (notificationBell) {
                console.log('📋 Clicking notification bell to open dropdown...');
                notificationBell.click();
                
                setTimeout(() => {
                    const dropdown = document.querySelector('.absolute.right-0.mt-2.w-80');
                    if (dropdown) {
                        console.log('✅ Unified notification dropdown opened');
                        
                        const notificationItems = dropdown.querySelectorAll('.px-4.py-3.border-b');
                        console.log(`📊 Found ${notificationItems.length} notification item(s)`);
                        
                        // Check for chat notifications
                        const chatNotifications = Array.from(notificationItems).filter(item => {
                            return item.textContent.includes('Admin') || item.textContent.includes('message');
                        });
                        
                        if (chatNotifications.length > 0) {
                            console.log(`✅ Found ${chatNotifications.length} chat notification(s) in unified dropdown`);
                        } else {
                            console.log('📭 No chat notifications in dropdown (normal if no unread messages)');
                        }
                    } else {
                        console.log('❌ Could not find unified notification dropdown');
                    }
                }, 500);
            }
        };
        
        // Add test function to window for manual testing
        window.testUnifiedDropdown = testDropdown;
        console.log('\n📋 Available test functions:');
        console.log('   - testUnifiedDropdown() - Test dropdown content');
        
        console.log('\n✅ Unified notification system test completed');
        console.log('🎯 Expected behavior:');
        console.log('   - Single bell icon for all notifications');
        console.log('   - Chat and regular notifications mixed in one dropdown');
        console.log('   - Real-time updates for both types');
        console.log('   - No separate chat notification buttons');
        
    } catch (error) {
        console.error('❌ Error testing unified notifications:', error);
    }
}

// Auto-run if called directly
testUnifiedChatNotifications();

// Also expose for manual calling
window.testUnifiedChatNotifications = testUnifiedChatNotifications;
