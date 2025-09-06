// Script untuk membuat sample grade data di Firestore
// Jalankan di browser console setelah login

// Sample data grade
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

console.log('Sample Grade Data:', sampleGradeData);
console.log('');
console.log('Untuk membuat data ini di Firestore:');
console.log('1. Buka Firebase Console');
console.log('2. Masuk ke Firestore Database');
console.log('3. Buka collection "users"');
console.log('4. Pilih document dengan UID user Anda');
console.log('5. Buat subcollection/document baru dengan nama "grade"');
console.log('6. Copy paste data di atas ke dalam document tersebut');
console.log('');
console.log('Atau jalankan function createGradeData() di console jika sudah ada setup Firebase');
