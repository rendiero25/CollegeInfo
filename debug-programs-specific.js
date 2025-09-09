// Debug script to check programs data specifically
// Run this in browser console on ExploreMajors page

console.log('=== PROGRAMS FILTER DEBUG ===');

// First check if we can access the React component state
if (window.React) {
    console.log('React found, checking for component data...');
}

// Check if there's any majorsData available
let majorsData = [];
try {
    // Try to get from localStorage first
    const stored = localStorage.getItem('majorsData');
    if (stored) {
        majorsData = JSON.parse(stored);
    }
} catch (e) {
    console.log('No localStorage data');
}

if (majorsData.length === 0) {
    console.log('No majorsData found in localStorage, checking global variables...');
    
    // Check common global variable names
    if (window.majorsData) {
        majorsData = window.majorsData;
        console.log('Found majorsData in window global');
    }
}

console.log('Total majors found:', majorsData.length);

// Analyze programs data specifically
if (majorsData.length > 0) {
    let majorsWithPrograms = 0;
    let majorsWithArrayPrograms = 0;
    let majorsWithStringPrograms = 0;
    let majorsWithNullPrograms = 0;
    const allPrograms = new Set();
    const sampleMajors = [];
    
    majorsData.forEach((major, index) => {
        // Sample first 5 majors for detailed analysis
        if (index < 5) {
            sampleMajors.push({
                index: index,
                majorName: major.majorName,
                university: major.universityName,
                majorPrograms: major.majorPrograms,
                majorProgramsType: typeof major.majorPrograms,
                isArray: Array.isArray(major.majorPrograms)
            });
        }
        
        if (major.majorPrograms !== undefined && major.majorPrograms !== null) {
            majorsWithPrograms++;
            
            if (Array.isArray(major.majorPrograms)) {
                majorsWithArrayPrograms++;
                major.majorPrograms.forEach(program => {
                    if (program && typeof program === 'string') {
                        allPrograms.add(program);
                    }
                });
            } else if (typeof major.majorPrograms === 'string') {
                majorsWithStringPrograms++;
                allPrograms.add(major.majorPrograms);
            }
        } else {
            majorsWithNullPrograms++;
        }
    });
    
    console.log('\n=== PROGRAMS DATA ANALYSIS ===');
    console.log('Majors with programs field:', majorsWithPrograms);
    console.log('Majors with array programs:', majorsWithArrayPrograms);
    console.log('Majors with string programs:', majorsWithStringPrograms);
    console.log('Majors with null/undefined programs:', majorsWithNullPrograms);
    console.log('Unique programs found:', allPrograms.size);
    
    console.log('\n=== SAMPLE MAJORS ===');
    sampleMajors.forEach(sample => {
        console.log(`Major ${sample.index + 1}: ${sample.majorName} (${sample.university})`);
        console.log(`  Programs: ${JSON.stringify(sample.majorPrograms)}`);
        console.log(`  Type: ${sample.majorProgramsType}, Is Array: ${sample.isArray}`);
    });
    
    console.log('\n=== UNIQUE PROGRAMS LIST ===');
    console.log(Array.from(allPrograms).sort());
    
} else {
    console.log('No majors data available for analysis');
}

// Check if data is being filtered out
console.log('\n=== CHECKING FILTER STATE ===');
// Look for filter elements in DOM
const filterElements = document.querySelectorAll('[class*="filter"]');
console.log('Filter elements found:', filterElements.length);

// Check for dropdown elements
const dropdownElements = document.querySelectorAll('[class*="dropdown"]');
console.log('Dropdown elements found:', dropdownElements.length);
