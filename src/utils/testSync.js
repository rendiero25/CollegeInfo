// Test script for scholarship-university synchronization
import { SyncService } from '../services/SyncService.js';

/**
 * Test the synchronization service
 */
export const testSynchronization = async () => {
    console.log('🧪 Testing Scholarship-University Synchronization');
    console.log('================================================');
    
    try {
        // 1. Validate current data integrity
        console.log('\n1. Validating current data integrity...');
        const validationResult = await SyncService.validateDataIntegrity();
        
        if (validationResult.success) {
            console.log(`✅ Validation completed`);
            console.log(`📊 Found ${validationResult.issues.length} issues`);
            
            if (validationResult.issues.length > 0) {
                console.log('\n🔍 Issues found:');
                validationResult.issues.forEach((issue, index) => {
                    console.log(`  ${index + 1}. ${issue.type}:`);
                    console.log(`     ${JSON.stringify(issue, null, 6)}`);
                });
            } else {
                console.log('🎉 No data integrity issues found!');
            }
        } else {
            console.error('❌ Validation failed:', validationResult.error);
        }
        
        // 2. Run synchronization
        console.log('\n2. Running synchronization...');
        const syncResult = await SyncService.syncUniversityScholarships();
        
        if (syncResult.success) {
            console.log(`✅ Synchronization completed: ${syncResult.message}`);
            
            if (syncResult.summary) {
                console.log('\n📋 Synchronization summary:');
                syncResult.summary.forEach(item => {
                    console.log(`  🏛️ ${item.universityName}: ${item.scholarshipCount} scholarships`);
                    if (item.scholarships.length > 0) {
                        console.log(`     💰 ${item.scholarships.join(', ')}`);
                    }
                });
            }
        } else {
            console.error('❌ Synchronization failed:', syncResult.message);
        }
        
        // 3. Validate again to confirm fixes
        console.log('\n3. Re-validating after synchronization...');
        const revalidationResult = await SyncService.validateDataIntegrity();
        
        if (revalidationResult.success) {
            console.log(`✅ Re-validation completed`);
            console.log(`📊 Issues remaining: ${revalidationResult.issues.length}`);
            
            if (revalidationResult.issues.length === 0) {
                console.log('🎉 All data integrity issues have been resolved!');
            } else {
                console.log('⚠️ Some issues still remain:');
                revalidationResult.issues.forEach((issue, index) => {
                    console.log(`  ${index + 1}. ${issue.type}:`);
                    console.log(`     ${JSON.stringify(issue, null, 6)}`);
                });
            }
        }
        
        console.log('\n🏁 Test completed successfully!');
        return {
            validation: validationResult,
            synchronization: syncResult,
            revalidation: revalidationResult
        };
        
    } catch (error) {
        console.error('❌ Test failed with error:', error);
        throw error;
    }
};

/**
 * Quick test to add a scholarship to a university
 */
export const testAddScholarshipToUniversity = async (universityId, scholarshipName) => {
    console.log(`🧪 Testing: Adding "${scholarshipName}" to university ${universityId}`);
    
    try {
        const result = await SyncService.addScholarshipToUniversity(universityId, scholarshipName);
        if (result) {
            console.log('✅ Successfully added scholarship to university');
        } else {
            console.log('❌ Failed to add scholarship to university');
        }
        return result;
    } catch (error) {
        console.error('❌ Error:', error);
        return false;
    }
};

/**
 * Quick test to remove a scholarship from a university
 */
export const testRemoveScholarshipFromUniversity = async (universityId, scholarshipName) => {
    console.log(`🧪 Testing: Removing "${scholarshipName}" from university ${universityId}`);
    
    try {
        const result = await SyncService.removeScholarshipFromUniversity(universityId, scholarshipName);
        if (result) {
            console.log('✅ Successfully removed scholarship from university');
        } else {
            console.log('❌ Failed to remove scholarship from university');
        }
        return result;
    } catch (error) {
        console.error('❌ Error:', error);
        return false;
    }
};
