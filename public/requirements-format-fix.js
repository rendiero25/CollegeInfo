// COPY PASTE SCRIPT INI KE BROWSER CONSOLE DI HALAMAN EXPLORE COLLEGES
// untuk menguji dan menambahkan sample requirements dengan format yang benar

console.log('🚀 Requirements Debug & Fix Script for New Format');

// Sample requirements dengan format yang benar: {type, subItem, value}
const sampleRequirementsNewFormat = [
    { type: "IELTS", subItem: "Reading", value: "< 6.0" },
    { type: "IELTS", subItem: "Writing", value: "> 6.5" },
    { type: "IELTS", subItem: "Speaking", value: "> 6.0" },
    { type: "IELTS", subItem: "Listening", value: "< 7.0" },
    { type: "TOEFL", subItem: "Reading", value: "> 20" },
    { type: "TOEFL", subItem: "Writing", value: "< 25" },
    { type: "TOEFL", subItem: "Speaking", value: "> 22" },
    { type: "TOEFL", subItem: "Listening", value: "< 28" },
    { type: "SAT", subItem: "Math", value: "> 600" },
    { type: "SAT", subItem: "English", value: "< 650" },
    { type: "ACT", subItem: "Composite", value: "> 25" },
    { type: "ACT", subItem: "Math", value: "< 28" },
    { type: "ACT", subItem: "English", value: "> 24" },
    { type: "GPA", subItem: "Overall", value: "> 3.0" },
    { type: "GPA", subItem: "Major", value: "< 3.5" },
    { type: "GMAT", subItem: "Total", value: "> 600" },
    { type: "GMAT", subItem: "Verbal", value: "< 35" },
    { type: "GMAT", subItem: "Quantitative", value: "> 40" },
    { type: "GRE", subItem: "Verbal", value: "> 150" },
    { type: "GRE", subItem: "Quantitative", value: "< 160" },
    { type: "GRE", subItem: "Writing", value: "> 4.0" },
    { type: "Bachelor's Degree", subItem: null, value: "Required" },
    { type: "Work Experience", subItem: null, value: "> 2 years" },
    { type: "Portfolio", subItem: null, value: "Required" },
    { type: "Interview", subItem: null, value: "Required" }
];

// Function to add requirements with new format
window.addNewFormatRequirements = async function() {
    try {
        console.log('📦 Loading Firebase modules...');
        
        // Import Firebase (make sure you're on a page where Firebase is loaded)
        const { collection, getDocs, doc, updateDoc } = await import('firebase/firestore');
        const configModule = await import('./src/firebase/config.js');
        const db = configModule.db;
        
        console.log('✅ Firebase loaded successfully');
        
        const snapshot = await getDocs(collection(db, 'universities'));
        console.log(`📊 Found ${snapshot.size} universities`);
        
        let updateCount = 0;
        
        // Process first 5 universities for testing
        const universities = snapshot.docs.slice(0, 5);
        
        for (const docRef of universities) {
            const data = docRef.data();
            console.log(`\n🏫 Processing: ${data.name}`);
            
            if (data.majors && Array.isArray(data.majors)) {
                let needsUpdate = false;
                
                const updatedMajors = data.majors.map(major => {
                    if (typeof major === 'object' && major.majorName) {
                        // Force update to new format for testing
                        needsUpdate = true;
                        
                        // Get 3-5 random requirements
                        const numReqs = Math.floor(Math.random() * 3) + 3;
                        const selectedReqs = [...sampleRequirementsNewFormat]
                            .sort(() => 0.5 - Math.random())
                            .slice(0, numReqs);
                        
                        console.log(`  📚 Major: ${major.majorName}`);
                        console.log(`  ➕ Adding ${selectedReqs.length} requirements:`, selectedReqs);
                        
                        // Show formatted requirements as they will appear in dropdown
                        selectedReqs.forEach(req => {
                            let formatted = req.type;
                            if (req.subItem) formatted += ` ${req.subItem}`;
                            formatted += ` ${req.value}`;
                            console.log(`     - "${formatted}"`);
                        });
                        
                        return {
                            ...major,
                            majorRequirements: selectedReqs
                        };
                    }
                    return major;
                });
                
                if (needsUpdate) {
                    await updateDoc(doc(db, 'universities', docRef.id), {
                        majors: updatedMajors
                    });
                    
                    updateCount++;
                    console.log(`✅ Updated ${data.name} with new format requirements`);
                }
            }
        }
        
        console.log(`\n🎉 Successfully updated ${updateCount} universities!`);
        console.log('🔄 Refresh the page to see the Requirements filter populated');
        console.log('📋 Expected dropdown options format: "IELTS Reading < 6.0", "TOEFL Writing > 25", etc.');
        
    } catch (error) {
        console.error('❌ Error:', error);
        console.log('💡 Make sure you are on the ExploreColleges page and Firebase is loaded');
    }
};

// Function to check current requirements format
window.checkRequirementsFormat = async function() {
    try {
        console.log('🔍 Checking current requirements format...');
        
        const { collection, getDocs } = await import('firebase/firestore');
        const configModule = await import('./src/firebase/config.js');
        const db = configModule.db;
        
        const snapshot = await getDocs(collection(db, 'universities'));
        console.log(`📊 Checking ${snapshot.size} universities...\n`);
        
        let oldFormatCount = 0;
        let newFormatCount = 0;
        const allFormattedReqs = new Set();
        
        snapshot.docs.slice(0, 5).forEach(doc => {
            const data = doc.data();
            console.log(`🏫 ${data.name}:`);
            
            if (data.majors && Array.isArray(data.majors)) {
                data.majors.forEach(major => {
                    if (typeof major === 'object' && major.majorRequirements && major.majorRequirements.length > 0) {
                        console.log(`  📚 ${major.majorName}:`);
                        
                        major.majorRequirements.forEach((req) => {
                            if (typeof req === 'object' && req.type && req.value) {
                                // New format
                                newFormatCount++;
                                let formatted = req.type;
                                if (req.subItem) formatted += ` ${req.subItem}`;
                                formatted += ` ${req.value}`;
                                allFormattedReqs.add(formatted);
                                console.log(`    ✅ NEW: "${formatted}"`);
                            } else if (typeof req === 'string') {
                                // Old format
                                oldFormatCount++;
                                allFormattedReqs.add(req);
                                console.log(`    ⚠️ OLD: "${req}"`);
                            }
                        });
                    }
                });
            }
        });
        
        console.log(`\n📊 Format Analysis:`);
        console.log(`  New format requirements: ${newFormatCount}`);
        console.log(`  Old format requirements: ${oldFormatCount}`);
        console.log(`  Unique requirements found: ${allFormattedReqs.size}`);
        
        console.log(`\n📋 All requirements (as they'll appear in dropdown):`);
        Array.from(allFormattedReqs).sort().forEach(req => {
            console.log(`  - "${req}"`);
        });
        
        return { newFormatCount, oldFormatCount, totalUnique: allFormattedReqs.size };
        
    } catch (error) {
        console.error('❌ Error:', error);
    }
};

// Export functions
console.log('✅ Requirements Format Script Loaded!');
console.log('\n📋 Available functions:');
console.log('  checkRequirementsFormat() - Check current data format');
console.log('  addNewFormatRequirements() - Add sample data with correct format');
console.log('\n💡 Start with: checkRequirementsFormat()');
console.log('📝 Expected format: {type: "IELTS", subItem: "Reading", value: "< 6.0"}');
console.log('🎯 Expected dropdown: "IELTS Reading < 6.0"');
