// Script untuk membuat sample requirements metadata dengan nama sebagai document ID
// Jalankan di browser console setelah login sebagai admin

async function createSampleRequirementsWithNames() {
    try {
        console.log('=== CREATING SAMPLE REQUIREMENTS USING NAMES AS DOC IDS ===');
        
        const sampleRequirements = [
            {
                name: "GPA",
                subItems: ["value"],
                description: "Grade Point Average on 4.0 scale",
                order: 1
            },
            {
                name: "SAT Score",
                subItems: ["Math", "Reading", "Writing"],
                description: "Scholastic Assessment Test scores",
                order: 2
            },
            {
                name: "TOEFL Score", 
                subItems: ["value"],
                description: "Test of English as a Foreign Language",
                order: 3
            },
            {
                name: "IELTS Score",
                subItems: ["value"],
                description: "International English Language Testing System",
                order: 4
            },
            {
                name: "ACT Score",
                subItems: ["Composite", "English", "Math", "Reading", "Science"],
                description: "American College Testing scores",
                order: 5
            }
        ];
        
        // Gunakan Firebase SDK yang tersedia di window
        if (window.firebase && window.firebase.firestore) {
            const db = window.firebase.firestore();
            
            // Create each requirement using requirement name as document ID
            for (const requirement of sampleRequirements) {
                // Use requirement name as document ID (replace spaces with underscores, lowercase)
                const docId = requirement.name.replace(/\s+/g, '_').toLowerCase();
                const docRef = db.collection('metadata').doc('requirements').collection('list').doc(docId);
                
                await docRef.set({
                    ...requirement,
                    createdAt: new Date().toISOString(),
                    createdBy: "System"
                });
                
                console.log(`✅ Created requirement: ${requirement.name} (ID: ${docId})`);
            }
            
            console.log('✅ All sample requirements created successfully!');
            console.log('📍 Location: metadata/requirements/list/{requirement_name}');
            console.log('📋 Document IDs: gpa, sat_score, toefl_score, ielts_score, act_score');
            console.log('🔄 Refresh halaman untuk melihat perubahan di edit mode');
            
        } else {
            console.error('❌ Firebase not available in window object');
        }
        
    } catch (error) {
        console.error('❌ Error creating requirements metadata:', error);
    }
}

async function checkRequirementsWithNames() {
    try {
        console.log('=== CHECKING REQUIREMENTS WITH NAMES AS DOC IDS ===');
        
        if (window.firebase && window.firebase.firestore) {
            const db = window.firebase.firestore();
            const snapshot = await db.collection('metadata').doc('requirements').collection('list').get();
            
            if (!snapshot.empty) {
                console.log(`✅ Found ${snapshot.docs.length} requirements in subcollection:`);
                
                const requirements = [];
                snapshot.docs.forEach(doc => {
                    const data = doc.data();
                    requirements.push({
                        docId: doc.id,
                        name: data.name || doc.id,
                        ...data
                    });
                    console.log(`📋 ${doc.id}: ${data.name}`, data.subItems ? `- SubItems: ${data.subItems.join(', ')}` : '');
                });
                
                // Sort by order
                requirements.sort((a, b) => (a.order || 0) - (b.order || 0));
                console.log('📊 Sorted requirements:', requirements);
                
            } else {
                console.log('❌ Requirements subcollection is empty');
                console.log('💡 Run createSampleRequirementsWithNames() to create them');
            }
        } else {
            console.error('❌ Firebase not available');
        }
        
    } catch (error) {
        console.error('❌ Error checking requirements:', error);
    }
}

async function deleteAllRequirementsWithNames() {
    try {
        console.log('=== DELETING ALL REQUIREMENTS ===');
        
        if (window.firebase && window.firebase.firestore) {
            const db = window.firebase.firestore();
            const snapshot = await db.collection('metadata').doc('requirements').collection('list').get();
            
            const batch = db.batch();
            snapshot.docs.forEach(doc => {
                batch.delete(doc.ref);
                console.log(`🗑️ Queued for deletion: ${doc.id}`);
            });
            
            await batch.commit();
            console.log('✅ All requirements deleted');
            
        } else {
            console.error('❌ Firebase not available');
        }
        
    } catch (error) {
        console.error('❌ Error deleting requirements:', error);
    }
}

// Export functions to window
window.createSampleRequirementsWithNames = createSampleRequirementsWithNames;
window.checkRequirementsWithNames = checkRequirementsWithNames;
window.deleteAllRequirementsWithNames = deleteAllRequirementsWithNames;

console.log('🔧 Updated Requirements functions ready:');
console.log('- createSampleRequirementsWithNames() - buat requirements dengan nama sebagai doc ID');
console.log('- checkRequirementsWithNames() - cek requirements dengan struktur baru');
console.log('- deleteAllRequirementsWithNames() - hapus semua requirements');
console.log('');
console.log('📍 Structure: metadata/requirements/list/{requirement_name}');
console.log('📋 Example Document IDs:');
console.log('  - gpa (GPA requirement)');
console.log('  - sat_score (SAT Score requirement)');
console.log('  - toefl_score (TOEFL Score requirement)');
console.log('  - ielts_score (IELTS Score requirement)');
console.log('  - act_score (ACT Score requirement)');
console.log('📝 Grade data structure (unchanged):');
console.log('{');
console.log('  "GPA": { "value": "3.7" },');
console.log('  "SAT Score": { "Math": "750", "Reading": "680", "Writing": "700" },');
console.log('  "TOEFL Score": { "value": "105" }');
console.log('}');
