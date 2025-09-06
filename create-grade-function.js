// Quick script untuk membuat grade data
// Jalankan di browser console setelah login

async function createGradeData() {
    try {
        // Import dari window globals jika ada
        const { db, auth } = window;
        
        if (!auth.currentUser) {
            console.error('❌ No user logged in');
            return;
        }
        
        const uid = auth.currentUser.uid;
        console.log('Creating grade data for user:', uid);
        
        const gradeData = {
            GPA: { value: "3.7" },
            semester: "Fall 2023",
            totalCredits: "45",
            coursesCompleted: "15",
            currentYear: "2nd Year",
            academicStatus: "Good Standing",
            createdAt: new Date().toISOString()
        };
        
        // Menggunakan setDoc dari Firebase
        const docRef = firebase.firestore().doc(`users/${uid}/grade`);
        await docRef.set(gradeData);
        
        console.log('✅ Grade data created successfully!');
        console.log('📊 Data:', gradeData);
        console.log('🔄 Refresh halaman untuk melihat perubahan');
        
    } catch (error) {
        console.error('❌ Error creating grade data:', error);
    }
}

// Export ke window
window.createGradeData = createGradeData;
console.log('🔧 Function ready: createGradeData()');
