/**
 * Test script for NotificationService
 */

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { createNotification, sendScholarshipShareNotification } from './src/services/NotificationService.js';

// Firebase config (you'll need to replace with your actual config)
const firebaseConfig = {
    // Add your Firebase config here
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function testNotificationService() {
    try {
        console.log('🧪 Testing Notification Service...');
        
        // Test basic createNotification function
        console.log('📝 Testing createNotification...');
        const notificationId = await createNotification(
            'test-user-id',
            'test',
            'Test Notification',
            'This is a test notification',
            { testData: 'test' }
        );
        
        console.log('✅ Basic notification created:', notificationId);
        
        // Test scholarship share notification
        console.log('🎓 Testing sendScholarshipShareNotification...');
        const testScholarship = {
            id: 'test-scholarship-id',
            name: 'Test Scholarship',
            amount: '$5,000'
        };
        
        const scholarshipNotificationId = await sendScholarshipShareNotification(
            'parent-user-id',
            'student-user-id',
            'Test Parent',
            testScholarship
        );
        
        console.log('✅ Scholarship notification created:', scholarshipNotificationId);
        console.log('🎉 All tests passed!');
        
    } catch (error) {
        console.error('❌ Test failed:', error);
        console.error('❌ Error details:', {
            message: error.message,
            code: error.code,
            stack: error.stack
        });
    }
}

// Run the test
testNotificationService();
