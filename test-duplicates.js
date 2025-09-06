// Simple test to check for duplicates in rankings
const testRankings = [1, 2, 3, 2, 4, 5, 1, 6, 7, 8, 9, 10];
const testRankingsString = ["1", "2", "3", "2", "4", "5", "1", "6"];
const testRankingsMixed = [1, "2", 3, "2", 4, "5", 1, "6"];

console.log('=== TEST DUPLICATE DETECTION ===');

function testDuplicateHandling(data, description) {
    console.log(`\n${description}:`);
    console.log('Original data:', data);
    
    // Method 1: Simple Set
    const simpleSet = new Set(data);
    console.log('Simple Set result:', Array.from(simpleSet));
    console.log('Simple Set size:', simpleSet.size);
    
    // Method 2: Normalized Set (our approach)
    const normalizedSet = new Set();
    data.forEach(item => {
        if (item !== null && item !== undefined && item !== '') {
            const normalized = Number(item);
            if (!isNaN(normalized)) {
                normalizedSet.add(normalized);
            }
        }
    });
    console.log('Normalized Set result:', Array.from(normalizedSet).sort((a, b) => a - b));
    console.log('Normalized Set size:', normalizedSet.size);
    
    // Check for duplicates
    const original = data.filter(item => item !== null && item !== undefined && item !== '');
    const unique = Array.from(normalizedSet);
    if (original.length !== unique.length) {
        console.log(`🔴 Duplicates found! Original: ${original.length}, Unique: ${unique.length}`);
    } else {
        console.log('✅ No duplicates detected');
    }
}

testDuplicateHandling(testRankings, 'Test 1: Numbers only');
testDuplicateHandling(testRankingsString, 'Test 2: Strings only');
testDuplicateHandling(testRankingsMixed, 'Test 3: Mixed types (numbers and strings)');

// Test with potential null/undefined values
const testWithNulls = [1, 2, null, 3, undefined, "", 2, "3", 4];
testDuplicateHandling(testWithNulls, 'Test 4: With null/undefined values');
