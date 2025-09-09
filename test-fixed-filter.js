// Debug script to test the fixed filter system
// Paste this in browser console at: http://localhost:5179/explore

console.clear();
console.log("🛠️ TESTING FIXED FILTER SYSTEM");

// Monitor filter execution
window.debugFilterExecution = function() {
    console.log("=== FILTER DEBUG TEST ===");
    
    // Override console.log to capture debug messages
    const originalLog = console.log;
    const filterLogs = [];
    
    console.log = function(...args) {
        const message = args.join(' ');
        
        // Capture filter-related logs
        if (message.includes('📅') || message.includes('⚡') || message.includes('🚫') || 
            message.includes('🔍') || message.includes('🌏') || message.includes('✅') ||
            message.includes('❌') || message.includes('🎯')) {
            filterLogs.push({
                time: new Date().toLocaleTimeString(),
                message: message
            });
        }
        
        originalLog.apply(console, args);
    };
    
    // Test sequence
    setTimeout(() => {
        console.log("1. 🔍 Looking for region dropdown...");
        
        const regionDropdown = Array.from(document.querySelectorAll('*')).find(el => 
            el.textContent && el.textContent.includes('Region') && el.textContent.includes('Select')
        );
        
        if (regionDropdown) {
            console.log("2. ✅ Found region dropdown, clicking...");
            regionDropdown.click();
            
            setTimeout(() => {
                // Look for Europe option
                const europeOption = Array.from(document.querySelectorAll('label')).find(label => 
                    label.textContent && label.textContent.trim() === 'Europe'
                );
                
                if (europeOption) {
                    console.log("3. 🇪🇺 Found Europe option, selecting...");
                    const checkbox = europeOption.querySelector('input[type="checkbox"]');
                    if (checkbox) {
                        checkbox.click();
                        
                        // Wait and show results
                        setTimeout(() => {
                            console.log("4. 📊 FILTER EXECUTION SUMMARY:");
                            filterLogs.forEach(log => {
                                console.log(`   ${log.time}: ${log.message}`);
                            });
                            
                            console.log("\n5. 🎯 EXPECTED LOGS TO SEE:");
                            console.log("   ✅ allUniversities not ready (if data not loaded yet)");
                            console.log("   ✅ Using cached universities data: [number]");
                            console.log("   ✅ Checking region filter with null checks");
                            console.log("   ✅ Universities passed/filtered with reasons");
                            console.log("   ✅ Filtering completed with count > 0");
                            
                            // Check if universities are displayed
                            const universityCards = document.querySelectorAll('[class*="card"], [class*="university"]');
                            console.log(`\n6. 📋 University cards found on page: ${universityCards.length}`);
                            
                        }, 3000);
                    }
                } else {
                    console.log("3. ❌ Europe option not found");
                    console.log("Available options:", Array.from(document.querySelectorAll('label'))
                        .map(l => l.textContent?.trim()).filter(t => t && t.length < 50));
                }
            }, 500);
        } else {
            console.log("2. ❌ Region dropdown not found");
        }
    }, 2000);
};

// Check for race conditions
window.checkRaceConditions = function() {
    console.log("🏃 CHECKING FOR RACE CONDITIONS...");
    
    // Monitor state changes
    let stateChanges = [];
    const startTime = Date.now();
    
    // Override setState functions if accessible
    console.log("Monitoring for rapid filter changes...");
    console.log("Try selecting multiple filters quickly to test race conditions");
    
    setTimeout(() => {
        console.log("Race condition test complete");
    }, 10000);
};

// Auto-run filter test
console.log("🚀 Starting filter test in 3 seconds...");
console.log("💡 Manual commands:");
console.log("   window.debugFilterExecution() - Test filter execution");
console.log("   window.checkRaceConditions() - Check for race conditions");

setTimeout(() => {
    window.debugFilterExecution();
}, 3000);
