// Script untuk menambahkan sample majorRequirements ke database
// Jalankan di browser console setelah login ke halaman web

// Function untuk menambahkan requirements ke universitas
async function addSampleRequirements() {
    console.log('🚀 Starting to add sample requirements...');
    
    try {
        // Import Firebase modules
        const { collection, getDocs, doc, updateDoc } = await import('firebase/firestore');
        const { db } = await import('../firebase/config.js');
        
        // Sample requirements
        const sampleRequirements = [
            "IELTS 6.5",
            "TOEFL 90", 
            "SAT 1200",
            "GPA 3.0",
            "Bachelor's Degree",
            "Work Experience",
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
            "Publications Required"
        ];
        
        // Get all universities
        const universitiesSnapshot = await getDocs(collection(db, 'universities'));
        console.log(`📊 Found ${universitiesSnapshot.size} universities`);
        
        let updatedCount = 0;
        
        for (const docSnapshot of universitiesSnapshot.docs) {
            const universityData = docSnapshot.data();
            const universityId = docSnapshot.id;
            
            console.log(`🏫 Processing: ${universityData.name}`);
            
            if (universityData.majors && Array.isArray(universityData.majors)) {
                const updatedMajors = universityData.majors.map(major => {
                    if (typeof major === 'object' && major.majorName) {
                        // Add random requirements if not exist
                        if (!major.majorRequirements || !Array.isArray(major.majorRequirements) || major.majorRequirements.length === 0) {
                            // Get 3-5 random requirements
                            const numRequirements = Math.floor(Math.random() * 3) + 3; // 3-5 requirements
                            const shuffled = [...sampleRequirements].sort(() => 0.5 - Math.random());
                            const selectedRequirements = shuffled.slice(0, numRequirements);
                            
                            return {
                                ...major,
                                majorRequirements: selectedRequirements
                            };
                        }
                        return major;
                    }
                    return major;
                });
                
                // Update university with new majors
                await updateDoc(doc(db, 'universities', universityId), {
                    majors: updatedMajors
                });
                
                updatedCount++;
                console.log(`✅ Updated ${universityData.name} with requirements`);
            }
        }
        
        console.log(`🎉 Successfully updated ${updatedCount} universities with sample requirements!`);
        console.log('🔄 Refresh the page to see the requirements filter populated.');
        
    } catch (error) {
        console.error('❌ Error adding sample requirements:', error);
    }
}

// Function untuk cek requirements yang ada
async function checkRequirements() {
    console.log('🔍 Checking existing requirements...');
    
    try {
        const { collection, getDocs } = await import('firebase/firestore');
        const { db } = await import('../firebase/config.js');
        
        const universitiesSnapshot = await getDocs(collection(db, 'universities'));
        const allRequirements = new Set();
        let universitiesWithRequirements = 0;
        
        universitiesSnapshot.docs.forEach(doc => {
            const data = doc.data();
            let hasRequirements = false;
            
            if (data.majors && Array.isArray(data.majors)) {
                data.majors.forEach(major => {
                    if (typeof major === 'object' && major.majorRequirements && Array.isArray(major.majorRequirements)) {
                        hasRequirements = true;
                        major.majorRequirements.forEach(req => allRequirements.add(req));
                    }
                });
            }
            
            if (hasRequirements) universitiesWithRequirements++;
        });
        
        console.log(`📊 Universities with requirements: ${universitiesWithRequirements}/${universitiesSnapshot.size}`);
        console.log(`🎯 Unique requirements found: ${allRequirements.size}`);
        console.log('Requirements:', Array.from(allRequirements).sort());
        
        return allRequirements.size > 0;
        
    } catch (error) {
        console.error('❌ Error checking requirements:', error);
        return false;
    }
}

// Export functions untuk digunakan di console
window.addSampleRequirements = addSampleRequirements;
window.checkRequirements = checkRequirements;

console.log('📝 Requirements Debug Helper Loaded!');
console.log('📋 Available functions:');
console.log('  - checkRequirements() : Check existing requirements data');
console.log('  - addSampleRequirements() : Add sample requirements to database');
console.log('');
console.log('💡 Run checkRequirements() first to see current state');
