// COPY PASTE SCRIPT INI KE BROWSER CONSOLE DI HALAMAN EXPLORE COLLEGES

console.log('🚀 Requirements Data Fixer Script');

// Function untuk menambahkan sample requirements
window.addRequirementsData = async function() {
    try {
        // Import Firebase functions dari context yang sudah ada
        const { collection, getDocs, doc, updateDoc } = await import('firebase/firestore');
        
        // Ambil db dari context aplikasi
        const dbModule = await import('../src/firebase/config.js');
        const db = dbModule.db;
        
        console.log('📦 Firebase modules loaded');
        
        const sampleReqs = [
            { type: "IELTS", subItem: "Reading", value: "< 6.0" },
            { type: "IELTS", subItem: "Writing", value: "> 6.5" },
            { type: "IELTS", subItem: "Speaking", value: "> 6.0" },
            { type: "TOEFL", subItem: "Reading", value: "> 20" },
            { type: "TOEFL", subItem: "Writing", value: "< 25" },
            { type: "SAT", subItem: "Math", value: "> 600" },
            { type: "SAT", subItem: "English", value: "< 650" },
            { type: "ACT", subItem: "Composite", value: "> 25" },
            { type: "GPA", subItem: "Overall", value: "> 3.0" },
            { type: "GMAT", subItem: "Total", value: "> 600" },
            { type: "GRE", subItem: "Verbal", value: "> 150" },
            { type: "Bachelor's Degree", subItem: null, value: "Required" }
        ];
        
        const snapshot = await getDocs(collection(db, 'universities'));
        console.log(`📊 Found ${snapshot.size} universities`);
        
        let updates = 0;
        for (const docRef of snapshot.docs) {
            const data = docRef.data();
            if (data.majors && Array.isArray(data.majors)) {
                const updatedMajors = data.majors.map(major => {
                    if (typeof major === 'object' && major.majorName && (!major.majorRequirements || major.majorRequirements.length === 0)) {
                        const numReqs = Math.floor(Math.random() * 3) + 3;
                        const reqs = [...sampleReqs].sort(() => 0.5 - Math.random()).slice(0, numReqs);
                        return { ...major, majorRequirements: reqs };
                    }
                    return major;
                });
                
                await updateDoc(doc(db, 'universities', docRef.id), { majors: updatedMajors });
                updates++;
                console.log(`✅ Updated ${data.name}`);
            }
        }
        
        console.log(`🎉 Updated ${updates} universities! Refresh page to see changes.`);
        
    } catch (error) {
        console.error('❌ Error:', error);
        console.log('💡 Make sure you are on the ExploreColleges page');
    }
};

// Function untuk cek data yang ada
window.checkRequirementsData = async function() {
    try {
        const { collection, getDocs } = await import('firebase/firestore');
        const dbModule = await import('../src/firebase/config.js');
        const db = dbModule.db;
        
        const snapshot = await getDocs(collection(db, 'universities'));
        const allReqs = new Set();
        let withReqs = 0;
        
        snapshot.docs.forEach(doc => {
            const data = doc.data();
            let hasReqs = false;
            if (data.majors && Array.isArray(data.majors)) {
                data.majors.forEach(major => {
                    if (typeof major === 'object' && major.majorRequirements && major.majorRequirements.length > 0) {
                        hasReqs = true;
                        major.majorRequirements.forEach(req => {
                            // Handle new format: {type, subItem, value}
                            if (typeof req === 'object' && req.type && req.value) {
                                let requirementText = req.type;
                                if (req.subItem) {
                                    requirementText += ` ${req.subItem}`;
                                }
                                requirementText += ` ${req.value}`;
                                allReqs.add(requirementText);
                            }
                            // Handle old format: string
                            else if (typeof req === 'string') {
                                allReqs.add(req);
                            }
                        });
                    }
                });
            }
            if (hasReqs) withReqs++;
        });
        
        console.log(`📊 ${withReqs}/${snapshot.size} universities have requirements`);
        console.log(`🎯 Found ${allReqs.size} unique requirements:`, Array.from(allReqs));
        return allReqs.size > 0;
        
    } catch (error) {
        console.error('❌ Error:', error);
    }
};

console.log('✅ Script loaded! Available functions:');
console.log('  checkRequirementsData() - Check current data');
console.log('  addRequirementsData() - Add sample requirements');
console.log('');
console.log('💡 Start with: checkRequirementsData()');
