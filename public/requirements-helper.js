// Script untuk menambahkan sample requirements ke database
// Buka browser console di halaman web dan copy-paste script ini

async function addSampleRequirementsToDatabase() {
    console.log('🚀 Adding sample requirements to universities...');
    
    try {
        // Import Firebase dari halaman yang sudah ada
        const { collection, getDocs, doc, updateDoc } = window.firebase || await import('firebase/firestore');
        const { db } = window.firebaseConfig || await import('./firebase/config');
        
        console.log('📦 Firebase modules loaded');
        
        // Sample requirements yang umum digunakan
        const sampleRequirements = [
            "IELTS 6.5",
            "TOEFL 90", 
            "SAT 1200",
            "GPA 3.0",
            "Bachelor's Degree",
            "Work Experience 2 years",
            "Research Experience",
            "Portfolio Required",
            "Interview Required",
            "Letter of Recommendation",
            "Personal Statement",
            "GMAT 600",
            "GRE 320",
            "IELTS 7.0",
            "SAT 1400",
            "GPA 3.5",
            "Master's Degree",
            "Publications Required",
            "Language Proficiency",
            "Transcript Required"
        ];
        
        // Fetch all universities
        const universitiesSnapshot = await getDocs(collection(db, 'universities'));
        console.log(`📊 Found ${universitiesSnapshot.size} universities to update`);
        
        let updateCount = 0;
        const batchPromises = [];
        
        for (const docSnapshot of universitiesSnapshot.docs) {
            const universityData = docSnapshot.data();
            const universityId = docSnapshot.id;
            
            if (universityData.majors && Array.isArray(universityData.majors)) {
                let needsUpdate = false;
                
                const updatedMajors = universityData.majors.map(major => {
                    if (typeof major === 'object' && major.majorName) {
                        // Cek apakah major sudah punya requirements
                        if (!major.majorRequirements || !Array.isArray(major.majorRequirements) || major.majorRequirements.length === 0) {
                            needsUpdate = true;
                            
                            // Generate 3-5 random requirements untuk major ini
                            const numReqs = Math.floor(Math.random() * 3) + 3; // 3-5 requirements
                            const shuffled = [...sampleRequirements].sort(() => 0.5 - Math.random());
                            const selectedReqs = shuffled.slice(0, numReqs);
                            
                            console.log(`  ➕ Adding requirements to ${major.majorName}:`, selectedReqs);
                            
                            return {
                                ...major,
                                majorRequirements: selectedReqs
                            };
                        }
                        return major;
                    }
                    return major;
                });
                
                if (needsUpdate) {
                    console.log(`🏫 Updating: ${universityData.name}`);
                    
                    // Add to batch
                    batchPromises.push(
                        updateDoc(doc(db, 'universities', universityId), {
                            majors: updatedMajors
                        })
                    );
                    
                    updateCount++;
                }
            }
        }
        
        // Execute all updates
        if (batchPromises.length > 0) {
            console.log(`⚡ Executing ${batchPromises.length} updates...`);
            await Promise.all(batchPromises);
            console.log(`✅ Successfully updated ${updateCount} universities!`);
        } else {
            console.log('ℹ️ All universities already have requirements data');
        }
        
        console.log('🔄 Refresh the page to see the updated requirements filter');
        
    } catch (error) {
        console.error('❌ Error updating requirements:', error);
        console.log('💡 Make sure you are on the correct page with Firebase loaded');
    }
}

// Function untuk check data requirements yang ada
async function checkCurrentRequirements() {
    console.log('🔍 Checking current requirements data...');
    
    try {
        const { collection, getDocs } = window.firebase || await import('firebase/firestore');
        const { db } = window.firebaseConfig || await import('./firebase/config');
        
        const universitiesSnapshot = await getDocs(collection(db, 'universities'));
        
        let totalUniversities = universitiesSnapshot.size;
        let universitiesWithReqs = 0;
        let allRequirements = new Set();
        
        universitiesSnapshot.docs.forEach(doc => {
            const data = doc.data();
            let hasReqs = false;
            
            if (data.majors && Array.isArray(data.majors)) {
                data.majors.forEach(major => {
                    if (typeof major === 'object' && major.majorRequirements && Array.isArray(major.majorRequirements) && major.majorRequirements.length > 0) {
                        hasReqs = true;
                        major.majorRequirements.forEach(req => allRequirements.add(req));
                    }
                });
            }
            
            if (hasReqs) universitiesWithReqs++;
        });
        
        console.log(`📊 Statistics:`);
        console.log(`   Total universities: ${totalUniversities}`);
        console.log(`   Universities with requirements: ${universitiesWithReqs}`);
        console.log(`   Unique requirements: ${allRequirements.size}`);
        console.log(`📝 All requirements found:`, Array.from(allRequirements).sort());
        
        return allRequirements.size > 0;
        
    } catch (error) {
        console.error('❌ Error checking requirements:', error);
    }
}

// Make functions available globally
window.addSampleRequirementsToDatabase = addSampleRequirementsToDatabase;
window.checkCurrentRequirements = checkCurrentRequirements;

console.log('📋 Requirements Helper Script Loaded!');
console.log('🔧 Available commands:');
console.log('  checkCurrentRequirements() - Check existing data');
console.log('  addSampleRequirementsToDatabase() - Add sample requirements');
console.log('');
console.log('💡 Run: checkCurrentRequirements()');
