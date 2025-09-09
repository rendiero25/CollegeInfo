// Quick debug script for browser console
// Paste this in browser console at http://localhost:5178/explore

console.clear();
console.log("🔥 QUICK REGION FILTER DEBUG");

// Override console.log to catch our debug messages
const originalLog = console.log;
let debugLogs = [];

console.log = function(...args) {
    // Capture debug logs that start with our emojis
    if (args[0] && typeof args[0] === 'string') {
        if (args[0].includes('🔍') || args[0].includes('🌏') || args[0].includes('📅') || args[0].includes('⚡') || args[0].includes('⏰')) {
            debugLogs.push({
                timestamp: new Date().toLocaleTimeString(),
                message: args.join(' ')
            });
        }
    }
    originalLog.apply(console, args);
};

// Function to show debug summary
window.showDebugSummary = function() {
    console.log("📊 DEBUG SUMMARY:");
    debugLogs.forEach(log => {
        console.log(`${log.timestamp}: ${log.message}`);
    });
    console.log(`Total debug logs: ${debugLogs.length}`);
};

// Function to simulate region filter
window.testRegionFilter = function() {
    console.log("🧪 Testing region filter manually...");
    
    // Look for region dropdown button
    const regionButton = Array.from(document.querySelectorAll('button, div')).find(el => 
        el.textContent && el.textContent.includes('Region') && el.textContent.includes('Select')
    );
    
    if (regionButton) {
        console.log("✅ Found region button, clicking...");
        regionButton.click();
        
        setTimeout(() => {
            // Look for Asia checkbox
            const asiaLabel = Array.from(document.querySelectorAll('label')).find(label => 
                label.textContent && label.textContent.trim() === 'Asia'
            );
            
            if (asiaLabel) {
                console.log("✅ Found Asia label, clicking...");
                const checkbox = asiaLabel.querySelector('input[type="checkbox"]');
                if (checkbox) {
                    checkbox.click();
                    console.log("✅ Asia checkbox clicked!");
                    
                    // Show summary after 2 seconds
                    setTimeout(() => {
                        window.showDebugSummary();
                    }, 2000);
                } else {
                    console.log("❌ No checkbox found in Asia label");
                }
            } else {
                console.log("❌ Asia option not found");
                console.log("Available options:", Array.from(document.querySelectorAll('label')).map(l => l.textContent.trim()));
            }
        }, 200);
    } else {
        console.log("❌ Region dropdown not found");
    }
};

// Auto-test after 3 seconds
setTimeout(() => {
    console.log("🚀 Auto-testing region filter...");
    window.testRegionFilter();
}, 3000);

console.log("💡 Manual commands available:");
console.log("- window.testRegionFilter() - Test region filter");
console.log("- window.showDebugSummary() - Show debug logs");
console.log("⏰ Auto-test will run in 3 seconds...");
