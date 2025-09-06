// Script untuk membuat sample requirements metadata
// Jalankan di browser console setelah login sebagai admin

async function createSampleRequirements() {
    try {
        console.log('=== CREATING SAMPLE REQUIREMENTS IN SUBCOLLECTION ===');
        
        const sampleRequirements = [
            {
                name: "GPA",
                subItems: ["value"],
                description: "Grade Point Average on 4.0 scale"
            },
            {
                name: "SAT Score",
                subItems: ["Math", "Reading", "Writing"],
                description: "Scholastic Assessment Test scores"
            },
            {
                name: "TOEFL Score", 
                subItems: ["value"],
                description: "Test of English as a Foreign Language"
            },
            {
                name: "IELTS Score",
                subItems: ["value"],
                description: "International English Language Testing System"
            },
            {
                name: "ACT Score",
                subItems: ["Composite", "English", "Math", "Reading", "Science"],
                description: "American College Testing scores"
            }
        ];
        
        // Gunakan Firebase SDK yang tersedia di window
        if (window.firebase && window.firebase.firestore) {
            const db = window.firebase.firestore();
            
            // Create each requirement as a separate document in subcollection
            for (let i = 0; i < sampleRequirements.length; i++) {
                const requirement = sampleRequirements[i];
                const docRef = db.collection('metadata').doc('requirements').collection('list').doc(`requirement_${i + 1}`);
                
                await docRef.set({
                    ...requirement,
                    order: i + 1,
                    createdAt: new Date().toISOString(),
                    createdBy: "System"
                });
                
                console.log(`✅ Created requirement ${i + 1}: ${requirement.name}`);
            }
            
            console.log('✅ All sample requirements created successfully!');
            console.log('� Location: metadata/requirements/list/{requirement_id}');
            console.log('🔄 Refresh halaman untuk melihat perubahan di edit mode');
            
        } else {
            console.error('❌ Firebase not available in window object');
        }
        
    } catch (error) {
        console.error('❌ Error creating requirements metadata:', error);
    }
}

async function checkRequirementsMetadata() {
    try {
        console.log('=== CHECKING REQUIREMENTS SUBCOLLECTION ===');
        
        if (window.firebase && window.firebase.firestore) {
            const db = window.firebase.firestore();
            const snapshot = await db.collection('metadata').doc('requirements').collection('list').get();
            
            if (!snapshot.empty) {
                console.log(`✅ Found ${snapshot.docs.length} requirements in subcollection:`);
                
                const requirements = [];
                snapshot.docs.forEach(doc => {
                    const data = doc.data();
                    requirements.push({
                        id: doc.id,
                        ...data
                    });
                    console.log(`${data.order || '?'}. ${data.name}`, data.subItems ? `- SubItems: ${data.subItems.join(', ')}` : '');
                });
                
                console.log('📊 Full requirements data:', requirements);
                
            } else {
                console.log('❌ Requirements subcollection is empty');
                console.log('💡 Run createSampleRequirements() to create them');
            }
        } else {
            console.error('❌ Firebase not available');
        }
        
    } catch (error) {
        console.error('❌ Error checking requirements:', error);
    }
}

async function deleteAllRequirements() {
    try {
        console.log('=== DELETING ALL REQUIREMENTS ===');
        
        if (window.firebase && window.firebase.firestore) {
            const db = window.firebase.firestore();
            const snapshot = await db.collection('metadata').doc('requirements').collection('list').get();
            
            const batch = db.batch();
            snapshot.docs.forEach(doc => {
                batch.delete(doc.ref);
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
window.createSampleRequirements = createSampleRequirements;
window.checkRequirementsMetadata = checkRequirementsMetadata;
window.deleteAllRequirements = deleteAllRequirements;

console.log('🔧 Requirements functions ready:');
console.log('- createSampleRequirements() - untuk membuat sample metadata di subcollection');
console.log('- checkRequirementsMetadata() - untuk cek metadata yang ada di subcollection');
console.log('- deleteAllRequirements() - untuk hapus semua requirements');
console.log('');
console.log('📍 New structure: metadata/requirements/list/{requirement_id}');
console.log('📝 Expected grade data structure (unchanged):');
console.log('{');
console.log('  "GPA": { "value": "3.7" },');
console.log('  "SAT Score": { "Math": "750", "Reading": "680", "Writing": "700" },');
console.log('  "TOEFL Score": { "value": "105" }');
console.log('}');
