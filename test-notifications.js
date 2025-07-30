// 🧪 TEST SCRIPT - Chat Notifications
// Run this in browser console to test notification system

async function testChatNotifications() {
    console.log('🧪 TESTING: Chat Notifications System');
    console.log('==========================================\n');
    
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
        
        // Check if HeaderNotification/HeaderNotificationUser components are rendered
        const notificationButton = document.querySelector('button[title="Chat Messages"]');
        if (notificationButton) {
            console.log('✅ Chat notification button found in header');
            
            // Check for notification badge
            const badge = notificationButton.querySelector('.bg-red-500');
            if (badge) {
                console.log('🔔 Notification badge present:', badge.textContent);
            } else {
                console.log('📭 No unread notifications');
            }
        } else {
            console.log('❌ Chat notification button not found');
        }
        
        // Test notification functionality based on role
        if (userRole === 'admin') {
            console.log('\n🔍 Testing Admin Notifications:');
            console.log('- Should receive notifications when users send messages');
            console.log('- Component: HeaderNotification.jsx');
        } else {
            console.log('\n🔍 Testing User Notifications:');
            console.log('- Should receive notifications when admin replies');
            console.log('- Component: HeaderNotificationUser.jsx');
        }
        
        console.log('\n✅ Test completed. Check header for notification icon.');
        
    } catch (error) {
        console.error('❌ Error testing notifications:', error);
    }
}

// Auto-run test
console.log('🧪 Chat Notifications Test Script Loaded');
console.log('Run testChatNotifications() to test the system');
