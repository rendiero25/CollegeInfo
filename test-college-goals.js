// Test file to verify College Goals data structure handling

// Test data structure from Firebase
const testFirebaseData = {
    name: 'John Doe',
    email: 'john@example.com',
    // Case 1: collegeGoals as array (current expected format)
    collegeGoals: [{
        desiredMajor: 'Computer Science',
        desiredDegree: 'Bachelor',
        targetCountry: 'USA',
        budgetRange: '50000-100000'
    }],
    // Case 2: scholarshipGoals as array
    scholarshipGoals: [{
        country: 'USA',
        major: 'Computer Science',
        type: 'Merit-based'
    }]
};

// Test data structure from Firebase (legacy format)
const testLegacyData = {
    name: 'Jane Doe',
    email: 'jane@example.com',
    // Case 1: collegeGoals as object (legacy format)
    collegeGoals: {
        desiredMajor: 'Business Administration',
        desiredDegree: 'Master',
        targetCountry: 'UK',
        budgetRange: '30000-60000'
    },
    // Case 2: scholarshipGoals as object
    scholarshipGoals: {
        country: 'UK',
        major: 'Business Administration',
        type: 'Need-based'
    }
};

// Test data structure from Firebase (empty/missing)
const testEmptyData = {
    name: 'Empty User',
    email: 'empty@example.com'
    // No collegeGoals or scholarshipGoals
};

// Function to process data (mimics the logic in DashboardUser.jsx)
function processUserData(data) {
    let collegeGoalsData;
    
    if (Array.isArray(data.collegeGoals) && data.collegeGoals.length > 0) {
        collegeGoalsData = data.collegeGoals[0];
        console.log('collegeGoals is array, using first element:', collegeGoalsData);
    } else if (data.collegeGoals && typeof data.collegeGoals === 'object' && !Array.isArray(data.collegeGoals)) {
        collegeGoalsData = data.collegeGoals;
        console.log('collegeGoals is object (legacy), using directly:', collegeGoalsData);
    } else {
        collegeGoalsData = {
            desiredMajor: '',
            desiredDegree: '',
            targetCountry: '',
            budgetRange: ''
        };
        console.log('collegeGoals not found or invalid, using default:', collegeGoalsData);
    }
    
    let scholarshipGoalsData;
    if (Array.isArray(data.scholarshipGoals) && data.scholarshipGoals.length > 0) {
        scholarshipGoalsData = data.scholarshipGoals[0];
        console.log('scholarshipGoals is array, using first element:', scholarshipGoalsData);
    } else if (data.scholarshipGoals && typeof data.scholarshipGoals === 'object' && !Array.isArray(data.scholarshipGoals)) {
        scholarshipGoalsData = data.scholarshipGoals;
        console.log('scholarshipGoals is object, using directly:', scholarshipGoalsData);
    } else {
        scholarshipGoalsData = {
            country: '',
            major: '',
            type: ''
        };
        console.log('scholarshipGoals not found or invalid, using default:', scholarshipGoalsData);
    }
    
    return {
        ...data,
        collegeGoals: collegeGoalsData,
        scholarshipGoals: scholarshipGoalsData
    };
}

// Test function to verify data processing
function testDataProcessing() {
    console.log('=== Test 1: Array format (current) ===');
    const result1 = processUserData(testFirebaseData);
    console.log('Result 1:', result1);
    console.log('College Goals:', result1.collegeGoals);
    console.log('Scholarship Goals:', result1.scholarshipGoals);
    
    console.log('\n=== Test 2: Object format (legacy) ===');
    const result2 = processUserData(testLegacyData);
    console.log('Result 2:', result2);
    console.log('College Goals:', result2.collegeGoals);
    console.log('Scholarship Goals:', result2.scholarshipGoals);
    
    console.log('\n=== Test 3: Empty data ===');
    const result3 = processUserData(testEmptyData);
    console.log('Result 3:', result3);
    console.log('College Goals:', result3.collegeGoals);
    console.log('Scholarship Goals:', result3.scholarshipGoals);
    
    // Test if all results have the expected structure
    const allResults = [result1, result2, result3];
    const expectedCollegeGoalsFields = ['desiredMajor', 'desiredDegree', 'targetCountry', 'budgetRange'];
    const expectedScholarshipGoalsFields = ['country', 'major', 'type'];
    
    allResults.forEach((result, index) => {
        console.log(`\n=== Validation Test ${index + 1} ===`);
        console.log('College Goals has all required fields:', 
            expectedCollegeGoalsFields.every(field => result.collegeGoals.hasOwnProperty(field)));
        console.log('Scholarship Goals has all required fields:', 
            expectedScholarshipGoalsFields.every(field => result.scholarshipGoals.hasOwnProperty(field)));
    });
}

// Run the test
testDataProcessing();
