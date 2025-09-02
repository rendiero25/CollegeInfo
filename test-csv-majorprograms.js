// Test CSV majorPrograms processing
// This is a simple test to verify CSV majorPrograms parsing

const testCSVData = `name,country,region,majors,programs,ranking,tuitionFee,description,image,webAddress
"Test University","United States","North America","[{\"majorName\":\"Computer Science\",\"majorRanking\":1,\"majorPrograms\":[\"Bachelor\",\"Master\",\"PhD\"]}]","Bachelor,Master,PhD",1,50000,"Test university","logo.png","https://test.edu"`;

// Simulate the processDataForFirestore function logic
function testMajorProgramsProcessing() {
    const row = {
        name: "Test University",
        majors: '[{"majorName":"Computer Science","majorRanking":1,"majorPrograms":["Bachelor","Master","PhD"]}]'
    };
    
    console.log('=== Testing Major Programs Processing ===');
    console.log('Input majors string:', row.majors);
    
    if (row.majors && typeof row.majors === 'string') {
        if (row.majors.startsWith('[') && row.majors.endsWith(']')) {
            try {
                const parsedMajors = JSON.parse(row.majors);
                
                if (Array.isArray(parsedMajors)) {
                    const processedMajors = parsedMajors.map(major => {
                        // Ensure majorPrograms is an array if it exists
                        if (major.majorPrograms && !Array.isArray(major.majorPrograms)) {
                            console.warn(`majorPrograms for ${major.majorName} is not an array, converting:`, major.majorPrograms);
                            if (typeof major.majorPrograms === 'string') {
                                major.majorPrograms = major.majorPrograms.split(',').map(p => p.trim());
                            } else {
                                major.majorPrograms = [];
                            }
                        }
                        
                        // Ensure majorPrograms is an empty array if not provided
                        if (!major.majorPrograms) {
                            major.majorPrograms = [];
                        }
                        
                        return major;
                    });
                    
                    console.log('✅ Processed majors successfully:', processedMajors);
                    console.log('✅ Major programs for first major:', processedMajors[0].majorPrograms);
                    
                    // Test validation
                    const validPrograms = ['Bachelor', 'Master', 'PhD', 'Certificate', 'Diploma'];
                    const firstMajorPrograms = processedMajors[0].majorPrograms;
                    const invalidPrograms = firstMajorPrograms.filter(prog => !validPrograms.includes(prog));
                    
                    if (invalidPrograms.length === 0) {
                        console.log('✅ All program types are valid');
                    } else {
                        console.log('❌ Invalid program types found:', invalidPrograms);
                    }
                    
                    return processedMajors;
                } else {
                    console.error('❌ Parsed majors is not an array');
                    return [];
                }
            } catch (error) {
                console.error('❌ Error parsing majors JSON:', error);
                return [];
            }
        }
    }
    
    return [];
}

// Run the test
console.log('Starting CSV majorPrograms processing test...');
testMajorProgramsProcessing();
console.log('Test completed.');
