// Debug script to check region filter data
// Paste this in browser console when on ExploreColleges page

console.log("🔍 Debugging Region Filter");

// Check filter state
console.log("Current filters state:", window.filtersState || "filters not exposed");

// Check universities data
if (window.universitiesRaw) {
    console.log("Universities data available:", window.universitiesRaw.length);
    
    // Sample first 3 universities
    console.log("Sample universities:", window.universitiesRaw.slice(0, 3).map(u => ({
        name: u.name,
        region: u.region,
        regionType: typeof u.region
    })));
    
    // Check unique regions
    const regions = [...new Set(window.universitiesRaw.map(u => u.region))];
    console.log("All unique regions:", regions);
    
    // Check how many universities have Asia region
    const asiaUniversities = window.universitiesRaw.filter(u => u.region === "Asia");
    console.log("Universities with Asia region:", asiaUniversities.length);
    console.log("Sample Asia universities:", asiaUniversities.slice(0, 3).map(u => u.name));
}

// Check if region filter is being applied
console.log("To test: Select Asia region and check if this matches any universities");

// Instructions for manual testing
console.log(`
📝 Manual testing steps:
1. Open browser dev tools
2. Go to Network tab  
3. Select 'Asia' in region filter
4. Check if any requests are made
5. Look at Console for filter activity logs
6. Check if universities are filtered correctly
`);
