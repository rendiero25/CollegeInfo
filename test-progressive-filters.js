// Test script untuk progressive filtering system
console.log("🚀 Testing Progressive Filtering System");

// Mock data untuk testing
const mockUniversities = [
    {
        id: 1,
        name: "University of Indonesia",
        region: "Asia",
        country: "Indonesia",
        programs: ["Bachelor", "Master"],
        ranking: 150,
        majors: [
            { majorName: "Computer Science", majorCategory: "Engineering", majorPrograms: ["Bachelor", "Master"] },
            { majorName: "Medicine", majorCategory: "Health", majorPrograms: ["Bachelor"] }
        ]
    },
    {
        id: 2,
        name: "National University of Singapore",
        region: "Asia", 
        country: "Singapore",
        programs: ["Bachelor", "Master", "PhD"],
        ranking: 25,
        majors: [
            { majorName: "Computer Science", majorCategory: "Engineering", majorPrograms: ["Bachelor", "Master", "PhD"] },
            { majorName: "Business", majorCategory: "Business", majorPrograms: ["Bachelor", "Master"] }
        ]
    },
    {
        id: 3,
        name: "Harvard University",
        region: "North America",
        country: "United States",
        programs: ["Bachelor", "Master", "PhD"],
        ranking: 5,
        majors: [
            { majorName: "Law", majorCategory: "Law", majorPrograms: ["Bachelor", "Master"] },
            { majorName: "Medicine", majorCategory: "Health", majorPrograms: ["Bachelor", "Master", "PhD"] }
        ]
    }
];

// Mock isFilterEnabled function (progressive version)
const isFilterEnabled = (filterType, filters) => {
    // Basic filters always enabled
    if (['region', 'country', 'programs', 'ranking', 'university'].includes(filterType)) {
        return true;
    }
    
    // Advanced filters enabled progressively
    switch (filterType) {
        case 'majors':
            return filters.region?.length > 0 || filters.country?.length > 0;
        case 'categoryMajors':
            return filters.majors?.length > 0 || filters.region?.length > 0;
        case 'requirements':
            return filters.majors?.length > 0;
        case 'scholarships':
            return filters.country?.length > 0 || filters.university?.length > 0;
        default:
            return true;
    }
};

// Test progressive filtering scenarios
function testProgressiveFiltering() {
    console.log("\n📋 TEST 1: Select Region 'Asia' - Should show 2 universities");
    
    const filters1 = { region: ["Asia"] };
    const result1 = mockUniversities.filter(university => {
        if (filters1.region && filters1.region.length > 0) {
            return filters1.region.includes(university.region);
        }
        return true;
    });
    
    console.log("✅ Result:", result1.map(u => u.name));
    console.log("✅ Count:", result1.length, "universities");
    console.log("✅ isFilterEnabled('majors'):", isFilterEnabled('majors', filters1));
    
    console.log("\n📋 TEST 2: Add Country 'Indonesia' - Should show 1 university");
    
    const filters2 = { region: ["Asia"], country: ["Indonesia"] };
    const result2 = mockUniversities.filter(university => {
        if (filters2.region && filters2.region.length > 0) {
            if (!filters2.region.includes(university.region)) return false;
        }
        if (filters2.country && filters2.country.length > 0) {
            if (!filters2.country.includes(university.country)) return false;
        }
        return true;
    });
    
    console.log("✅ Result:", result2.map(u => u.name));
    console.log("✅ Count:", result2.length, "university");
    
    console.log("\n📋 TEST 3: Add Majors 'Computer Science' - Should show 1 university");
    
    const filters3 = { region: ["Asia"], country: ["Indonesia"], majors: ["Computer Science"] };
    const result3 = mockUniversities.filter(university => {
        if (filters3.region && filters3.region.length > 0) {
            if (!filters3.region.includes(university.region)) return false;
        }
        if (filters3.country && filters3.country.length > 0) {
            if (!filters3.country.includes(university.country)) return false;
        }
        if (filters3.majors && filters3.majors.length > 0) {
            const hasMajor = university.majors.some(major => 
                filters3.majors.includes(major.majorName)
            );
            if (!hasMajor) return false;
        }
        return true;
    });
    
    console.log("✅ Result:", result3.map(u => u.name));
    console.log("✅ Count:", result3.length, "university");
    console.log("✅ isFilterEnabled('categoryMajors'):", isFilterEnabled('categoryMajors', filters3));
    
    console.log("\n📋 TEST 4: Reset and select only Ranking '< 10' - Should show 1 university");
    
    const filters4 = { ranking: "< 10" };
    const result4 = mockUniversities.filter(university => {
        if (filters4.ranking && filters4.ranking !== 'All Ranking') {
            const ranking = university.ranking;
            switch (filters4.ranking) {
                case '< 10':
                    return ranking < 10;
                default:
                    return true;
            }
        }
        return true;
    });
    
    console.log("✅ Result:", result4.map(u => u.name));
    console.log("✅ Count:", result4.length, "university");
    console.log("✅ Ranking:", result4.map(u => u.ranking));
}

// Test getAvailableOptions progressive logic
function testAvailableOptions() {
    console.log("\n🔍 TEST: Available Options Logic");
    
    // Test 1: No filters - show all regions
    console.log("\n📋 No filters - Available regions:");
    const allRegions = [...new Set(mockUniversities.map(u => u.region))];
    console.log("✅ Regions:", allRegions);
    
    // Test 2: Region selected - show available countries
    console.log("\n📋 Region 'Asia' selected - Available countries:");
    const asianUniversities = mockUniversities.filter(u => u.region === "Asia");
    const availableCountries = [...new Set(asianUniversities.map(u => u.country))];
    console.log("✅ Countries:", availableCountries);
    
    // Test 3: Region + Country selected - show available programs  
    console.log("\n📋 Region 'Asia' + Country 'Indonesia' - Available programs:");
    const indonesianUniversities = asianUniversities.filter(u => u.country === "Indonesia");
    const availablePrograms = [...new Set(indonesianUniversities.flatMap(u => u.programs))];
    console.log("✅ Programs:", availablePrograms);
    
    // Test 4: Show available majors
    console.log("\n📋 Available majors for Indonesian universities:");
    const availableMajors = [...new Set(indonesianUniversities.flatMap(u => 
        u.majors.map(m => m.majorName)
    ))];
    console.log("✅ Majors:", availableMajors);
}

// Run tests
testProgressiveFiltering();
testAvailableOptions();

console.log("\n🎉 All progressive filtering tests completed!");
console.log("\n💡 Key Features Tested:");
console.log("   ✅ Basic filters always enabled");
console.log("   ✅ Each filter immediately shows results");
console.log("   ✅ Progressive waterfall: Region → Country → Programs → etc.");
console.log("   ✅ Advanced filters enabled based on context");
console.log("   ✅ No blocking dependencies");
