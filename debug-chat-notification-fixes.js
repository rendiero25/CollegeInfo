// 🔧 DEBUG CHAT NOTIFICATION FIXES
// Test apakah notifikasi chat sekarang bisa dihapus dengan benar

window.debugChatNotificationFixes = async function() {
    console.log('🔧 DEBUGGING CHAT NOTIFICATION FIXES');
    console.log('===================================');
    
    try {
        // Check if NotificationDropdown is working properly
        console.log('\n🔍 Test 1: Checking notification bell...');
        const notificationBell = document.querySelector('[data-testid="notification-bell"], .relative .p-2');
        if (notificationBell) {
            console.log('✅ Found notification bell');
            const badge = notificationBell.querySelector('.bg-red-500');
            if (badge) {
                console.log(`🔴 Current notification count: ${badge.textContent}`);
            } else {
                console.log('⚪ No unread notifications');
            }
        }
        
        // Check localStorage for dismissed notifications
        console.log('\n🔍 Test 2: Checking localStorage dismissed notifications...');
        const currentUser = window.firebase?.auth?.currentUser;
        if (currentUser) {
            const chatKey = `dismissedChatNotifications_${currentUser.uid}`;
            const regularKey = `dismissedNotifications_${currentUser.uid}`;
            
            const dismissedChats = localStorage.getItem(chatKey);
            const dismissedRegular = localStorage.getItem(regularKey);
            
            console.log('💾 Dismissed chat notifications:', dismissedChats ? JSON.parse(dismissedChats) : 'None');
            console.log('💾 Dismissed regular notifications:', dismissedRegular ? JSON.parse(dismissedRegular) : 'None');
        }
        
        // Simulate notification click test
        console.log('\n🔍 Test 3: Testing notification interaction...');
        console.log('📋 Steps to test:');
        console.log('   1. Click the notification bell');
        console.log('   2. Look for chat notifications (orange chat icon)');
        console.log('   3. Click on a chat notification - it should disappear');
        console.log('   4. Click the X button on a notification - it should be deleted');
        console.log('   5. Send a new message from admin - new notification should appear');
        
        // Listen for notification state changes
        console.log('\n👂 Setting up notification state listener...');
        let originalConsoleLog = console.log;
        
        // Intercept console logs to see notification handling
        console.log = function(...args) {
            if (args[0] && typeof args[0] === 'string') {
                if (args[0].includes('NotificationDropdown:') || 
                    args[0].includes('Chat notification') ||
                    args[0].includes('✅') ||
                    args[0].includes('🔄') ||
                    args[0].includes('🗑️')) {
                    originalConsoleLog.apply(console, ['🔧 INTERCEPTED:', ...args]);
                }
            }
            originalConsoleLog.apply(console, args);
        };
        
        console.log('✅ Console intercept setup complete');
        console.log('💡 Now interact with notifications to see real-time debugging');
        
        // Store original function for restoration
        window.restoreConsole = function() {
            console.log = originalConsoleLog;
            console.log('🔧 Console logging restored to normal');
        };
        
    } catch (error) {
        console.error('❌ Error in debug test:', error);
    }
};

// Test notification format consistency
window.testNotificationFormat = function() {
    console.log('\n🔍 TESTING NOTIFICATION FORMAT CONSISTENCY');
    console.log('=========================================');
    
    // Test the message key generation logic
    const sampleMessage = {
        timestamp: new Date(),
        senderId: 'testSender',
        text: 'Test message'
    };
    
    const chatId = 'test_chat_123';
    const messageTime = sampleMessage.timestamp;
    const messageKey = `chat_${chatId}_${messageTime.getTime()}`;
    
    console.log('📝 Sample message key generation:');
    console.log('   Chat ID:', chatId);
    console.log('   Message time:', messageTime.toISOString());
    console.log('   Generated key:', messageKey);
    console.log('   Key length:', messageKey.length);
    
    // Test dismissed notification checking
    const dismissedSet = new Set();
    console.log('\n🧪 Testing dismissed notification logic:');
    console.log('   Before dismiss:', dismissedSet.has(messageKey));
    dismissedSet.add(messageKey);
    console.log('   After dismiss:', dismissedSet.has(messageKey));
    console.log('   Set contents:', Array.from(dismissedSet));
};

// Auto-run debug
console.log('🚀 Chat notification fix debug script loaded');
console.log('💡 Run: debugChatNotificationFixes()');
console.log('💡 Run: testNotificationFormat()');
console.log('💡 Run: restoreConsole() to stop intercepting logs');
