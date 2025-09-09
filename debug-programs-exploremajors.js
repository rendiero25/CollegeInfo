// Debug Programs Data in ExploreMajors
// Run this in browser console on ExploreMajors page

console.log('=== PROGRAMS DATA DEBUG FOR EXPLOREMAJORS ===');

// Function to analyze majors data
function analyzePrograms() {
    // Try to get data from React component state
    let majorsData = [];
    
    // Check localStorage first
    try {
        const stored = localStorage.getItem('allMajorsData');
        if (stored) {
            majorsData = JSON.parse(stored);
            console.log('Found allMajorsData in localStorage:', majorsData.length, 'items');
        }
    } catch (e) {
        console.log('No allMajorsData in localStorage');
    }
    
    if (majorsData.length === 0) {
        console.log('No majors data found. Make sure page is loaded.');
        return;
    }
    
    // Analyze programs specifically
    let totalMajors = majorsData.length;
    let majorsWithPrograms = 0;
    let majorsWithArrayPrograms = 0;
    let majorsWithStringPrograms = 0;
    let majorsWithEmptyPrograms = 0;
    let majorsWithNullPrograms = 0;
    
    const programsFrequency = {};
    const sampleMajorsWithPrograms = [];
    const sampleMajorsWithoutPrograms = [];
    
    majorsData.forEach((major, index) => {
        const hasPrograms = major.majorPrograms !== undefined && major.majorPrograms !== null;
        
        if (hasPrograms) {
            majorsWithPrograms++;
            
            if (Array.isArray(major.majorPrograms)) {
                majorsWithArrayPrograms++;
                
                if (major.majorPrograms.length === 0) {
                    majorsWithEmptyPrograms++;
                } else {
                    // Count programs
                    major.majorPrograms.forEach(program => {
                        if (typeof program === 'string' && program.trim()) {
                            const cleanProgram = program.trim();
                            programsFrequency[cleanProgram] = (programsFrequency[cleanProgram] || 0) + 1;
                        }
                    });
                    
                    // Sample majors with programs
                    if (sampleMajorsWithPrograms.length < 5) {
                        sampleMajorsWithPrograms.push({
                            index: index,
                            majorName: major.majorName,
                            university: major.universityName,
                            programs: major.majorPrograms,
                            programCount: major.majorPrograms.length
                        });
                    }
                }
            } else if (typeof major.majorPrograms === 'string') {
                majorsWithStringPrograms++;
                const cleanProgram = major.majorPrograms.trim();
                if (cleanProgram) {
                    programsFrequency[cleanProgram] = (programsFrequency[cleanProgram] || 0) + 1;
                }
            }
        } else {
            majorsWithNullPrograms++;
            
            // Sample majors without programs
            if (sampleMajorsWithoutPrograms.length < 3) {
                sampleMajorsWithoutPrograms.push({
                    index: index,
                    majorName: major.majorName,
                    university: major.universityName,
                    programs: major.majorPrograms
                });
            }
        }
    });
    
    console.log('\n=== PROGRAMS ANALYSIS RESULTS ===');
    console.log('Total majors:', totalMajors);
    console.log('Majors with programs field:', majorsWithPrograms);
    console.log('Majors with array programs:', majorsWithArrayPrograms);
    console.log('Majors with string programs:', majorsWithStringPrograms);
    console.log('Majors with empty array programs:', majorsWithEmptyPrograms);
    console.log('Majors with null/undefined programs:', majorsWithNullPrograms);
    
    const uniquePrograms = Object.keys(programsFrequency);
    console.log('Unique programs found:', uniquePrograms.length);
    
    if (uniquePrograms.length > 0) {
        console.log('\n=== PROGRAMS LIST ===');
        uniquePrograms.sort().forEach(program => {
            console.log(`${program} (${programsFrequency[program]} times)`);
        });
        
        console.log('\n=== SAMPLE MAJORS WITH PROGRAMS ===');
        sampleMajorsWithPrograms.forEach(sample => {
            console.log(`${sample.majorName} at ${sample.university}:`);
            console.log('  Programs:', sample.programs);
        });
    } else {
        console.log('\n❌ NO PROGRAMS DATA FOUND!');
        console.log('\n=== SAMPLE MAJORS WITHOUT PROGRAMS ===');
        sampleMajorsWithoutPrograms.forEach(sample => {
            console.log(`${sample.majorName} at ${sample.university}:`);
            console.log('  Programs field:', sample.programs);
        });
    }
    
    // Check filter options
    console.log('\n=== CHECKING FILTER OPTIONS ===');
    
    // Try to access filterOptions from component state
    try {
        const filterElements = document.querySelectorAll('[data-filter-type="programs"]');
        console.log('Programs filter elements found:', filterElements.length);
        
        // Check if programs dropdown has options
        const dropdownContent = document.querySelector('[data-filter-type="programs"] .dropdown-content');
        if (dropdownContent) {
            const options = dropdownContent.querySelectorAll('[role="option"]');
            console.log('Programs dropdown options found:', options.length);
        }
    } catch (e) {
        console.log('Could not check filter elements:', e.message);
    }
}

// Run the analysis
analyzePrograms();

// Also check if we can access React component data
if (window.React) {
    console.log('\n=== REACT COMPONENT CHECK ===');
    console.log('React detected. Try to find component instance...');
    
    // Look for common React fiber properties
    const mainElement = document.getElementById('root') || document.querySelector('[data-reactroot]') || document.body;
    if (mainElement && mainElement._reactInternalFiber) {
        console.log('Found React fiber on main element');
    } else if (mainElement && mainElement._reactInternalInstance) {
        console.log('Found React instance on main element');
    } else {
        console.log('Could not access React component state directly');
    }
}
