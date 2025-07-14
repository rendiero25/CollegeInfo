// Test script to create some activity logs for testing behavior-based recommendations
import { logActivity } from '../services/ActivityLogger.js';

// Sample test activities
const testActivities = [
    {
        type: 'search',
        keyword: 'computer science',
        targetType: 'university'
    },
    {
        type: 'search',
        keyword: 'USA',
        targetType: 'university'
    },
    {
        type: 'filter',
        keyword: 'country:USA',
        targetType: 'university'
    },
    {
        type: 'search',
        keyword: 'engineering',
        targetType: 'scholarship'
    },
    {
        type: 'view_profile',
        targetId: 'some-university-id',
        targetType: 'university'
    },
    {
        type: 'view_profile',
        targetId: 'some-scholarship-id',
        targetType: 'scholarship'
    }
];

// Function to create test data
export const createTestActivityLogs = async (userId) => {
    try {
        console.log('Creating test activity logs...');
        
        for (const activity of testActivities) {
            await logActivity(userId, activity);
            console.log('Created activity:', activity);
        }
        
        console.log('✅ Test activity logs created successfully!');
    } catch (error) {
        console.error('❌ Error creating test activity logs:', error);
    }
};

// You can call this function in console to create test data:
// createTestActivityLogs('your-user-id');
