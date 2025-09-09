// Debug script to check programs data in ExploreMajors
// Run this in browser console when on ExploreMajors page

console.log('=== DEBUGGING PROGRAMS DATA ===');

// Get majorsData from localStorage or check if it exists
let majorsData = [];
try {
    const storedData = localStorage.getItem('majorsData');
    if (storedData) {
        majorsData = JSON.parse(storedData);
        console.log('Found majorsData in localStorage:', majorsData.length, 'items');
    }
} catch (e) {
    console.log('No majorsData in localStorage');
}

// Sample a few majors to check their structure
if (majorsData.length > 0) {
    console.log('\n=== SAMPLE MAJOR STRUCTURES ===');
    for (let i = 0; i < Math.min(5, majorsData.length); i++) {
        const major = majorsData[i];
        console.log(`\nMajor ${i + 1}:`, {
            majorName: major.majorName,
            universityName: major.universityName,
            majorPrograms: major.majorPrograms,
            majorProgramsType: typeof major.majorPrograms,
            majorProgramsLength: Array.isArray(major.majorPrograms) ? major.majorPrograms.length : 'not array'
        });
    }
}

// Extract all unique programs
const allPrograms = new Set();
let majorsWithPrograms = 0;
let totalMajors = majorsData.length;

majorsData.forEach(major => {
    if (major.majorPrograms && Array.isArray(major.majorPrograms)) {
        majorsWithPrograms++;
        major.majorPrograms.forEach(program => {
            if (program && typeof program === 'string') {
                allPrograms.add(program);
            }
        });
    }
});

console.log('\n=== PROGRAMS SUMMARY ===');
console.log('Total majors:', totalMajors);
console.log('Majors with programs:', majorsWithPrograms);
console.log('Unique programs found:', allPrograms.size);
console.log('Programs list:', Array.from(allPrograms).sort());

// Check if there are any majorPrograms fields with different data types
console.log('\n=== CHECKING DATA TYPES ===');
const programsDataTypes = {};
majorsData.forEach(major => {
    const type = typeof major.majorPrograms;
    if (!programsDataTypes[type]) programsDataTypes[type] = 0;
    programsDataTypes[type]++;
});
console.log('majorPrograms data types:', programsDataTypes);
