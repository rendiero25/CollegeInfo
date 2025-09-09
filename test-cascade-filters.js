// Test script untuk cascade filtering system
console.log("🚀 Testing Cascade Filtering System");

// Test isFilterEnabled logic
function testIsFilterEnabled() {
    console.log("\n📋 TEST: isFilterEnabled Function Logic");
    
    // Mock filters state untuk testing
    const mockFilters = {
        region: [],
        country: [],
        programs: [],
        ranking: '',
        university: [],
        majors: [],
        categoryMajors: [],
        tuitionFee: '',
        requirements: [],
        scholarships: []
    };
    
    // Test isFilterEnabled function (cascade version)
    const isFilterEnabled = (filterType, filters) => {
        switch (filterType) {
            case 'region':
                return true; // Always enabled (first filter)
            case 'country':
                return filters.region && filters.region.length > 0;
            case 'programs':
                return filters.country && filters.country.length > 0;
            case 'ranking':
                return filters.programs && filters.programs.length > 0;
            case 'university':
                return filters.ranking && filters.ranking !== '' && filters.ranking !== 'All Ranking';
            case 'majors':
                return filters.university && filters.university.length > 0;
            case 'categoryMajors':
                return filters.majors && filters.majors.length > 0;
            case 'requirements':
                return filters.majors && filters.majors.length > 0;
            case 'scholarships':
                return filters.university && filters.university.length > 0;
            case 'tuitionFee':
                return filters.university && filters.university.length > 0;
            default:
                return true;
        }
    };
    
    // Test 1: Initial state - only region should be enabled
    console.log("🔍 Test 1: Initial state (no filters selected)");
    const filterTypes = ['region', 'country', 'programs', 'ranking', 'university', 'majors'];
    filterTypes.forEach(type => {
        const enabled = isFilterEnabled(type, mockFilters);
        console.log(`   ${type}: ${enabled ? '✅ ENABLED' : '❌ DISABLED'}`);
    });
    
    // Test 2: After selecting region
    console.log("\n🔍 Test 2: After selecting region 'Asia'");
    const filtersWithRegion = { ...mockFilters, region: ['Asia'] };
    filterTypes.forEach(type => {
        const enabled = isFilterEnabled(type, filtersWithRegion);
        console.log(`   ${type}: ${enabled ? '✅ ENABLED' : '❌ DISABLED'}`);
    });
    
    // Test 3: After selecting region + country
    console.log("\n🔍 Test 3: After selecting region 'Asia' + country 'Indonesia'");
    const filtersWithCountry = { ...filtersWithRegion, country: ['Indonesia'] };
    filterTypes.forEach(type => {
        const enabled = isFilterEnabled(type, filtersWithCountry);
        console.log(`   ${type}: ${enabled ? '✅ ENABLED' : '❌ DISABLED'}`);
    });
    
    // Test 4: After selecting region + country + programs
    console.log("\n🔍 Test 4: After selecting region 'Asia' + country 'Indonesia' + programs 'Bachelor'");
    const filtersWithPrograms = { ...filtersWithCountry, programs: ['Bachelor'] };
    filterTypes.forEach(type => {
        const enabled = isFilterEnabled(type, filtersWithPrograms);
        console.log(`   ${type}: ${enabled ? '✅ ENABLED' : '❌ DISABLED'}`);
    });
    
    // Test 5: After selecting ranking
    console.log("\n🔍 Test 5: After selecting ranking '< 10'");
    const filtersWithRanking = { ...filtersWithPrograms, ranking: '< 10' };
    filterTypes.forEach(type => {
        const enabled = isFilterEnabled(type, filtersWithRanking);
        console.log(`   ${type}: ${enabled ? '✅ ENABLED' : '❌ DISABLED'}`);
    });
    
    // Test 6: Complete cascade - all filters enabled
    console.log("\n🔍 Test 6: After selecting university 'Harvard'");
    const filtersWithUniversity = { ...filtersWithRanking, university: ['Harvard'] };
    const allFilterTypes = ['region', 'country', 'programs', 'ranking', 'university', 'majors', 'categoryMajors', 'tuitionFee', 'requirements', 'scholarships'];
    allFilterTypes.forEach(type => {
        const enabled = isFilterEnabled(type, filtersWithUniversity);
        console.log(`   ${type}: ${enabled ? '✅ ENABLED' : '❌ DISABLED'}`);
    });
}

// Test cascade reset behavior
function testCascadeReset() {
    console.log("\n📋 TEST: Cascade Reset Behavior");
    
    const filterOrder = ['region', 'country', 'programs', 'ranking', 'university', 'majors', 'categoryMajors', 'tuitionFee', 'requirements', 'scholarships'];
    
    // Simulate filter change that clears a filter
    function simulateFilterReset(changedFilterType, newFilters) {
        const currentIndex = filterOrder.indexOf(changedFilterType);
        console.log(`🔄 Simulating reset of ${changedFilterType} (index ${currentIndex})`);
        
        // Reset all subsequent filters
        for (let i = currentIndex + 1; i < filterOrder.length; i++) {
            const nextFilterType = filterOrder[i];
            if (Array.isArray(newFilters[nextFilterType])) {
                newFilters[nextFilterType] = [];
            } else {
                newFilters[nextFilterType] = '';
            }
            console.log(`   🧹 Reset ${nextFilterType}`);
        }
        
        return newFilters;
    }
    
    // Test scenario: User had selected all filters, then clears country
    const fullFilters = {
        region: ['Asia'],
        country: ['Indonesia'],
        programs: ['Bachelor'],
        ranking: '< 10',
        university: ['Harvard'],
        majors: ['Computer Science'],
        categoryMajors: ['Engineering'],
        tuitionFee: '50000',
        requirements: ['TOEFL 100'],
        scholarships: ['Merit Based']
    };
    
    console.log("🔍 Initial state (all filters selected):");
    Object.entries(fullFilters).forEach(([key, value]) => {
        console.log(`   ${key}: ${JSON.stringify(value)}`);
    });
    
    // Clear country filter
    console.log("\n🔄 Clearing country filter...");
    const resetFilters = simulateFilterReset('country', { ...fullFilters, country: [] });
    
    console.log("\n✅ Final state after reset:");
    Object.entries(resetFilters).forEach(([key, value]) => {
        console.log(`   ${key}: ${JSON.stringify(value)}`);
    });
}

// Run tests
testIsFilterEnabled();
testCascadeReset();

console.log("\n🎉 All cascade filtering tests completed!");
console.log("\n💡 Expected Behavior:");
console.log("   ✅ Only Region filter enabled initially");
console.log("   ✅ Country enabled after Region selected");
console.log("   ✅ Programs enabled after Country selected");
console.log("   ✅ Ranking enabled after Programs selected");
console.log("   ✅ University enabled after Ranking selected");
console.log("   ✅ Advanced filters enabled after University selected");
console.log("   ✅ Clearing any filter resets all subsequent filters");
