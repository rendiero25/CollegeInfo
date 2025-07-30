// 🧪 TEST SCRIPT - Chat Widget Loop Fix
// Run this in browser console to test notification click behavior

async function testChatNotificationLoop() {
    console.log('🧪 TESTING: Chat Notification Click Loop Fix');
    console.log('=============================================\n');
    
    try {
        // Check current user
        const auth = window.firebaseAuth || window.auth;
        if (!auth.currentUser) {
            console.error('❌ Not logged in');
            return;
        }
        
        console.log('👤 Current User:', auth.currentUser.email);
        
        // 1. Check if notification button exists
        const notificationButton = document.querySelector('button[title="Chat Messages"]');
        if (!notificationButton) {
            console.log('❌ Notification button not found');
            return;
        }
        
        console.log('✅ Found notification button');
        
        // 2. Check if ChatWidget exists
        const chatButton = document.querySelector('button[title="Chat with Admin"]');
        if (!chatButton) {
            console.log('❌ ChatWidget button not found');
            return;
        }
        
        console.log('✅ Found ChatWidget button');
        
        // 3. Test notification click behavior
        console.log('\n🔍 Testing notification click behavior...');
        
        // Click notification button to open dropdown
        notificationButton.click();
        
        setTimeout(() => {
            // Look for notification items
            const notificationItems = document.querySelectorAll('.px-4.py-3.border-b.border-gray-100');
            
            if (notificationItems.length > 0) {
                console.log(`✅ Found ${notificationItems.length} notification(s)`);
                
                // Test clicking the first notification
                console.log('🔍 Testing notification item click...');
                
                // Monitor ChatWidget state changes
                let openCount = 0;
                let closeCount = 0;
                
                const observer = new MutationObserver((mutations) => {
                    mutations.forEach((mutation) => {
                        if (mutation.type === 'childList') {
                            const chatWindow = document.querySelector('.fixed.bottom-20.right-6');
                            if (chatWindow) {
                                openCount++;
                                console.log(`📂 ChatWidget opened (count: ${openCount})`);
                            } else {
                                if (openCount > 0) {
                                    closeCount++;
                                    console.log(`📋 ChatWidget closed (count: ${closeCount})`);
                                }
                            }
                        }
                    });
                });
                
                observer.observe(document.body, {
                    childList: true,
                    subtree: true
                });
                
                // Click the first notification
                notificationItems[0].click();
                
                // Check results after 2 seconds
                setTimeout(() => {
                    observer.disconnect();
                    
                    console.log('\n🎯 TEST RESULTS:');
                    console.log(`Open count: ${openCount}`);
                    console.log(`Close count: ${closeCount}`);
                    
                    if (openCount === 1 && closeCount === 0) {
                        console.log('✅ SUCCESS: No loop detected - ChatWidget opened once');
                    } else if (openCount > 1 || closeCount > 0) {
                        console.log('❌ LOOP DETECTED: ChatWidget opened/closed multiple times');
                        console.log('💡 Check state management in App.jsx and ChatWidget.jsx');
                    } else {
                        console.log('⚠️ ChatWidget did not open - check notification click handler');
                    }
                    
                    // Final state check
                    const finalChatWindow = document.querySelector('.fixed.bottom-20.right-6');
                    console.log(`Final ChatWidget state: ${finalChatWindow ? 'OPEN' : 'CLOSED'}`);
                    
                }, 2000);
                
            } else {
                console.log('📭 No notifications found to test');
                
                // Close notification dropdown
                notificationButton.click();
                
                // Simulate creating a test notification
                console.log('\n💡 To test properly:');
                console.log('1. Login as admin in another tab/window');
                console.log('2. Send a message to this user');
                console.log('3. Come back and run this test again');
            }
        }, 500);
        
    } catch (error) {
        console.error('❌ Error in test:', error);
    }
}

// Auto-run info
console.log('🧪 Chat Loop Fix Test Script Loaded');
console.log('Run testChatNotificationLoop() to test the fix');

// Expose function globally
window.testChatNotificationLoop = testChatNotificationLoop;
