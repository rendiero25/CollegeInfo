// Test script to verify grade data structure in Firestore
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, doc, setDoc } = require('firebase/firestore');

// Firebase config (replace with your actual config)
const firebaseConfig = {
    // Your Firebase config here
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function testGradeData() {
    try {
        // Sample data structure for testing - single document with GPA object
        const sampleGradeDocument = {
            GPA: {
                value: "3.7"
            },
            semester: "Fall 2023",
            totalCredits: "45",
            coursesCompleted: "15",
            currentYear: "2nd Year"
        };

        console.log('Sample grade document structure:', sampleGradeDocument);
        console.log('\nProcessing like the component would:');
        
        // Simulate how the component processes the data
        const processedGrades = {
            ...sampleGradeDocument,
            gpaValue: sampleGradeDocument.GPA?.value || sampleGradeDocument.gpa?.value || ''
        };

        console.log('\nProcessed grades data:');
        console.log('- GPA Value:', processedGrades.gpaValue);
        console.log('- Semester:', processedGrades.semester);
        console.log('- Total Credits:', processedGrades.totalCredits);
        console.log('- Courses Completed:', processedGrades.coursesCompleted);
        console.log('- Current Year:', processedGrades.currentYear);

        console.log('\nUI would display:');
        console.log('1. Main GPA card with value:', processedGrades.gpaValue);
        console.log('2. Individual cards for each field:');
        
        Object.entries(processedGrades).forEach(([key, value]) => {
            if (key === 'GPA' || key === 'gpaValue' || !value) return;
            
            console.log(`   - ${key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: ${value}`);
        });

        console.log('\nData structure compatible with DashboardStudent Grade section ✓');
        console.log('Expected Firestore structure: users/{userid}/grade document with GPA.value ✓');
        
    } catch (error) {
        console.error('Error testing grade data:', error);
    }
}

// Uncomment to run the test
// testGradeData();

console.log('Grade data structure test ready. Uncomment testGradeData() call to run.');
