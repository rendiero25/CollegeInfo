// Debug script untuk memeriksa data grade di Firestore
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { getAuth, onAuthStateChanged } from 'firebase/auth';

// Import config Firebase (sesuaikan dengan config yang ada)
import { db, auth } from '../src/firebaseConfig.js';

async function debugGradeData() {
    try {
        console.log('=== DEBUG GRADE DATA ===');
        
        // Cek user yang sedang login
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ Tidak ada user yang login');
            return;
        }
        
        console.log('✅ User login:', currentUser.uid);
        console.log('📧 Email:', currentUser.email);
        
        // Cek document grade
        const gradeDocRef = doc(db, 'users', currentUser.uid, 'grade');
        console.log('📄 Mengecek path:', `users/${currentUser.uid}/grade`);
        
        const gradeDocSnapshot = await getDoc(gradeDocRef);
        
        if (gradeDocSnapshot.exists()) {
            const gradeData = gradeDocSnapshot.data();
            console.log('✅ Document grade ditemukan!');
            console.log('📊 Data grade:', gradeData);
            console.log('🎯 GPA value:', gradeData.GPA?.value);
            console.log('📋 Fields yang ada:', Object.keys(gradeData));
        } else {
            console.log('❌ Document grade TIDAK ditemukan');
            console.log('💡 Pastikan document grade ada di path:', `users/${currentUser.uid}/grade`);
            
            // Cek apakah document user ada
            const userDocRef = doc(db, 'users', currentUser.uid);
            const userDocSnapshot = await getDoc(userDocRef);
            
            if (userDocSnapshot.exists()) {
                console.log('✅ Document user ditemukan');
                console.log('👤 User data:', userDocSnapshot.data());
            } else {
                console.log('❌ Document user juga TIDAK ditemukan');
            }
        }
        
    } catch (error) {
        console.error('❌ Error debugging grade data:', error);
    }
}

// Function untuk membuat sample data grade
async function createSampleGradeData() {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ Tidak ada user yang login');
            return;
        }
        
        const sampleGradeData = {
            GPA: {
                value: "3.7"
            },
            semester: "Fall 2023",
            totalCredits: "45",
            coursesCompleted: "15",
            currentYear: "2nd Year",
            academicStatus: "Good Standing",
            lastUpdated: new Date().toISOString()
        };
        
        const gradeDocRef = doc(db, 'users', currentUser.uid, 'grade');
        await setDoc(gradeDocRef, sampleGradeData);
        
        console.log('✅ Sample grade data berhasil dibuat!');
        console.log('📊 Data yang dibuat:', sampleGradeData);
        
    } catch (error) {
        console.error('❌ Error membuat sample data:', error);
    }
}

// Export functions
window.debugGradeData = debugGradeData;
window.createSampleGradeData = createSampleGradeData;

console.log('🔧 Debug functions ready:');
console.log('- debugGradeData() - untuk cek data grade');
console.log('- createSampleGradeData() - untuk buat sample data');
