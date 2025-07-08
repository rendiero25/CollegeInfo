import { 
    collection, 
    getDocs, 
    updateDoc, 
    doc,
    writeBatch 
} from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Service for synchronizing scholarships data between collections
 */
export class SyncService {
    
    /**
     * Synchronize scholarships field in universities collection
     * This function will:
     * 1. Get all scholarships from scholarships collection
     * 2. Get all universities from universities collection
     * 3. Update each university's scholarships field based on scholarships that reference it
     */
    static async syncUniversityScholarships() {
        console.log('🔄 Starting university scholarships synchronization...');
        
        try {
            // Get all scholarships
            const scholarshipsSnapshot = await getDocs(collection(db, 'scholarships'));
            const scholarships = scholarshipsSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            // Get all universities
            const universitiesSnapshot = await getDocs(collection(db, 'universities'));
            const universities = universitiesSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            console.log(`📊 Found ${scholarships.length} scholarships and ${universities.length} universities`);
            
            // Create a map of university ID to scholarship names
            const universityScholarshipsMap = new Map();
            
            // Initialize map with empty arrays for all universities
            universities.forEach(uni => {
                universityScholarshipsMap.set(uni.id, []);
            });
            
            // Process scholarships and build the map
            scholarships.forEach(scholarship => {
                const scholarshipName = scholarship.name;
                
                if (!scholarshipName) {
                    console.warn(`⚠️ Scholarship ${scholarship.id} has no name, skipping`);
                    return;
                }
                
                // Handle new format (multiple universities)
                if (scholarship.universities && Array.isArray(scholarship.universities)) {
                    scholarship.universities.forEach(uni => {
                        if (uni.universityId && universityScholarshipsMap.has(uni.universityId)) {
                            const currentScholarships = universityScholarshipsMap.get(uni.universityId);
                            if (!currentScholarships.includes(scholarshipName)) {
                                currentScholarships.push(scholarshipName);
                            }
                        } else {
                            console.warn(`⚠️ University ${uni.universityId} not found for scholarship ${scholarshipName}`);
                        }
                    });
                }
                
                // Handle old format (single university)
                else if (scholarship.university) {
                    if (universityScholarshipsMap.has(scholarship.university)) {
                        const currentScholarships = universityScholarshipsMap.get(scholarship.university);
                        if (!currentScholarships.includes(scholarshipName)) {
                            currentScholarships.push(scholarshipName);
                        }
                    } else {
                        console.warn(`⚠️ University ${scholarship.university} not found for scholarship ${scholarshipName}`);
                    }
                }
                
                else {
                    console.warn(`⚠️ Scholarship ${scholarshipName} has no university reference`);
                }
            });
            
            // Update universities in batches
            const batch = writeBatch(db);
            let updateCount = 0;
            
            universityScholarshipsMap.forEach((scholarshipNames, universityId) => {
                const universityRef = doc(db, 'universities', universityId);
                batch.update(universityRef, {
                    scholarships: scholarshipNames,
                    lastSyncAt: new Date()
                });
                updateCount++;
            });
            
            // Commit the batch
            await batch.commit();
            
            console.log(`✅ Successfully synchronized ${updateCount} universities`);
            
            // Log summary
            const summary = Array.from(universityScholarshipsMap.entries()).map(([uniId, scholarships]) => {
                const uni = universities.find(u => u.id === uniId);
                return {
                    universityName: uni?.name || 'Unknown',
                    scholarshipCount: scholarships.length,
                    scholarships: scholarships
                };
            });
            
            console.log('📋 Synchronization summary:');
            summary.forEach(item => {
                console.log(`  ${item.universityName}: ${item.scholarshipCount} scholarships`);
                if (item.scholarships.length > 0) {
                    console.log(`    - ${item.scholarships.join(', ')}`);
                }
            });
            
            return {
                success: true,
                message: `Successfully synchronized ${updateCount} universities`,
                summary
            };
            
        } catch (error) {
            console.error('❌ Error during synchronization:', error);
            return {
                success: false,
                message: `Synchronization failed: ${error.message}`,
                error
            };
        }
    }
    
    /**
     * Update a specific university's scholarships field
     * @param {string} universityId - The university document ID
     * @param {string[]} scholarshipNames - Array of scholarship names
     */
    static async updateUniversityScholarships(universityId, scholarshipNames) {
        try {
            const universityRef = doc(db, 'universities', universityId);
            await updateDoc(universityRef, {
                scholarships: scholarshipNames,
                lastSyncAt: new Date()
            });
            console.log(`✅ Updated university ${universityId} with ${scholarshipNames.length} scholarships`);
            return true;
        } catch (error) {
            console.error(`❌ Error updating university ${universityId}:`, error);
            return false;
        }
    }
    
    /**
     * Add a scholarship to a university's scholarships field
     * @param {string} universityId - The university document ID
     * @param {string} scholarshipName - The scholarship name to add
     */
    static async addScholarshipToUniversity(universityId, scholarshipName) {
        try {
            const universityRef = doc(db, 'universities', universityId);
            
            // Get current scholarships
            const universitiesSnapshot = await getDocs(collection(db, 'universities'));
            const university = universitiesSnapshot.docs.find(doc => doc.id === universityId);
            
            if (!university) {
                console.error(`University ${universityId} not found`);
                return false;
            }
            
            const currentScholarships = university.data().scholarships || [];
            
            // Add if not already present
            if (!currentScholarships.includes(scholarshipName)) {
                currentScholarships.push(scholarshipName);
                await updateDoc(universityRef, {
                    scholarships: currentScholarships,
                    lastSyncAt: new Date()
                });
                console.log(`✅ Added scholarship "${scholarshipName}" to university ${universityId}`);
            } else {
                console.log(`ℹ️ Scholarship "${scholarshipName}" already exists in university ${universityId}`);
            }
            
            return true;
        } catch (error) {
            console.error(`❌ Error adding scholarship to university ${universityId}:`, error);
            return false;
        }
    }
    
    /**
     * Remove a scholarship from a university's scholarships field
     * @param {string} universityId - The university document ID
     * @param {string} scholarshipName - The scholarship name to remove
     */
    static async removeScholarshipFromUniversity(universityId, scholarshipName) {
        try {
            const universityRef = doc(db, 'universities', universityId);
            
            // Get current scholarships
            const universitiesSnapshot = await getDocs(collection(db, 'universities'));
            const university = universitiesSnapshot.docs.find(doc => doc.id === universityId);
            
            if (!university) {
                console.error(`University ${universityId} not found`);
                return false;
            }
            
            const currentScholarships = university.data().scholarships || [];
            
            // Remove if present
            const filteredScholarships = currentScholarships.filter(name => name !== scholarshipName);
            
            if (filteredScholarships.length !== currentScholarships.length) {
                await updateDoc(universityRef, {
                    scholarships: filteredScholarships,
                    lastSyncAt: new Date()
                });
                console.log(`✅ Removed scholarship "${scholarshipName}" from university ${universityId}`);
            } else {
                console.log(`ℹ️ Scholarship "${scholarshipName}" was not found in university ${universityId}`);
            }
            
            return true;
        } catch (error) {
            console.error(`❌ Error removing scholarship from university ${universityId}:`, error);
            return false;
        }
    }
    
    /**
     * Validate data integrity between scholarships and universities collections
     */
    static async validateDataIntegrity() {
        console.log('🔍 Validating data integrity...');
        
        try {
            // Get all data
            const scholarshipsSnapshot = await getDocs(collection(db, 'scholarships'));
            const scholarships = scholarshipsSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            const universitiesSnapshot = await getDocs(collection(db, 'universities'));
            const universities = universitiesSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            const issues = [];
            
            // Check for orphaned scholarship references in universities
            universities.forEach(uni => {
                const scholarshipNames = uni.scholarships || [];
                scholarshipNames.forEach(scholarshipName => {
                    const scholarshipExists = scholarships.some(s => s.name === scholarshipName);
                    if (!scholarshipExists) {
                        issues.push({
                            type: 'orphaned_scholarship_reference',
                            university: uni.name,
                            universityId: uni.id,
                            scholarshipName
                        });
                    }
                });
            });
            
            // Check for scholarships without university references
            scholarships.forEach(scholarship => {
                let hasValidUniversity = false;
                
                if (scholarship.universities && Array.isArray(scholarship.universities)) {
                    hasValidUniversity = scholarship.universities.some(uni => 
                        universities.some(u => u.id === uni.universityId)
                    );
                } else if (scholarship.university) {
                    hasValidUniversity = universities.some(u => u.id === scholarship.university);
                }
                
                if (!hasValidUniversity) {
                    issues.push({
                        type: 'scholarship_without_university',
                        scholarship: scholarship.name,
                        scholarshipId: scholarship.id
                    });
                }
            });
            
            // Check for missing scholarship references in universities
            scholarships.forEach(scholarship => {
                if (scholarship.universities && Array.isArray(scholarship.universities)) {
                    scholarship.universities.forEach(uniRef => {
                        const university = universities.find(u => u.id === uniRef.universityId);
                        if (university) {
                            const universityScholarships = university.scholarships || [];
                            if (!universityScholarships.includes(scholarship.name)) {
                                issues.push({
                                    type: 'missing_scholarship_reference',
                                    university: university.name,
                                    universityId: university.id,
                                    scholarship: scholarship.name,
                                    scholarshipId: scholarship.id
                                });
                            }
                        }
                    });
                } else if (scholarship.university) {
                    const university = universities.find(u => u.id === scholarship.university);
                    if (university) {
                        const universityScholarships = university.scholarships || [];
                        if (!universityScholarships.includes(scholarship.name)) {
                            issues.push({
                                type: 'missing_scholarship_reference',
                                university: university.name,
                                universityId: university.id,
                                scholarship: scholarship.name,
                                scholarshipId: scholarship.id
                            });
                        }
                    }
                }
            });
            
            console.log(`🔍 Validation complete. Found ${issues.length} issues.`);
            issues.forEach(issue => {
                console.warn(`⚠️ ${issue.type}:`, issue);
            });
            
            return {
                success: true,
                issues,
                summary: {
                    totalScholarships: scholarships.length,
                    totalUniversities: universities.length,
                    issueCount: issues.length
                }
            };
            
        } catch (error) {
            console.error('❌ Error during validation:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}
