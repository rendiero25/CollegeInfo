/**
 * Debug Parent Role Issue
 * 
 * This script creates a test parent user and checks role assignment
 */

import { db } from './src/firebase/config.js';
import { collection, addDoc, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';

// Create a test parent user
async function createTestParentUser() {
    try {
        console.log('🔍 Creating test parent user...');
        
        const testParentData = {
            email: 'test.parent@example.com',
            name: 'Test Parent',
            role: 'parent',
            status: 'active',
            createdAt: new Date(),
            updatedAt: new Date(),
            // Parent-specific fields
            childrenInfo: {
                childAge: '17',
                childEducationLevel: 'high-school',
                relationshipToChild: 'parent'
            },
            contactInfo: {
                phone: '+1234567890',
                preferredContactMethod: 'email'
            }
        };
        
        const docRef = await addDoc(collection(db, 'users'), testParentData);
        console.log('✅ Test parent user created with ID:', docRef.id);
        return docRef.id;
        
    } catch (error) {
        console.error('❌ Error creating test parent user:', error);
    }
}

// Check existing users with parent role
async function checkParentUsers() {
    try {
        console.log('🔍 Checking for users with parent role...');
        
        const usersRef = collection(db, 'users');
        const parentQuery = query(usersRef, where('role', '==', 'parent'));
        const parentSnapshot = await getDocs(parentQuery);
        
        if (parentSnapshot.empty) {
            console.log('❌ No parent users found in database');
            return [];
        }
        
        const parentUsers = [];
        parentSnapshot.forEach((doc) => {
            const userData = doc.data();
            parentUsers.push({
                id: doc.id,
                ...userData
            });
            console.log(`✅ Parent user found: ${userData.email} (${doc.id})`);
        });
        
        return parentUsers;
        
    } catch (error) {
        console.error('❌ Error checking parent users:', error);
        return [];
    }
}

// Update existing user to parent role (for testing)
async function updateUserToParent(userId) {
    try {
        console.log(`🔄 Updating user ${userId} to parent role...`);
        
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, {
            role: 'parent',
            updatedAt: new Date(),
            childrenInfo: {
                childAge: '16',
                childEducationLevel: 'high-school',
                relationshipToChild: 'parent'
            }
        });
        
        console.log('✅ User updated to parent role successfully');
        
    } catch (error) {
        console.error('❌ Error updating user to parent:', error);
    }
}

// Main debug function
async function debugParentRole() {
    console.log('🚀 Starting parent role debug...');
    
    // Check current parent users
    const existingParents = await checkParentUsers();
    
    if (existingParents.length === 0) {
        console.log('🔧 No parent users found. Creating test parent...');
        await createTestParentUser();
        
        // Check again
        await checkParentUsers();
    }
    
    console.log('✅ Parent role debug completed');
}

// Export functions for browser console use
window.debugParentRole = debugParentRole;
window.createTestParentUser = createTestParentUser;
window.checkParentUsers = checkParentUsers;
window.updateUserToParent = updateUserToParent;

console.log('🔧 Parent role debug functions loaded. Use:');
console.log('- debugParentRole() - Full debug check');
console.log('- checkParentUsers() - Check existing parent users');
console.log('- createTestParentUser() - Create a test parent');
console.log('- updateUserToParent(userId) - Convert user to parent');
