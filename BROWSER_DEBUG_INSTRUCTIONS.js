/**
 * DEBUGGING STEPS untuk Region Filter Issue
 * 
 * 1. Buka http://localhost:5178/explore di browser
 * 2. Buka Developer Tools (F12)
 * 3. Pilih tab Console
 * 4. Copy script di bawah ini ke console dan tekan Enter
 */

// === PASTE THIS IN BROWSER CONSOLE ===
console.clear();
console.log("🔧 Region Filter Debug Started");

// Function to manually test region filter
window.debugRegionFilter = function() {
    console.log("=== DEBUGGING REGION FILTER ===");
    
    // Check current filter state (if accessible)
    try {
        // Try to access React component state if available
        const reactRoot = document.querySelector('#root');
        if (reactRoot && reactRoot._reactInternalInstance) {
            console.log("React instance found");
        }
    } catch (e) {
        console.log("Cannot access React state directly");
    }
    
    // Simulate region filter selection
    console.log("Looking for Asia in region options...");
    
    // Find and click region dropdown
    const regionElements = Array.from(document.querySelectorAll('*')).filter(el => 
        el.textContent && el.textContent.includes('Region') && 
        !el.querySelector('*')?.textContent?.includes('Region')
    );
    
    console.log("Found region-related elements:", regionElements.length);
    
    if (regionElements.length > 0) {
        console.log("Region elements:", regionElements.map(el => ({
            text: el.textContent.substring(0, 50),
            classes: el.className
        })));
    }
    
    // Look for checkboxes or options with "Asia"
    const asiaElements = Array.from(document.querySelectorAll('*')).filter(el => 
        el.textContent && el.textContent.trim() === 'Asia'
    );
    
    console.log("Found Asia elements:", asiaElements.length);
    
    if (asiaElements.length > 0) {
        console.log("Asia elements:", asiaElements.map(el => ({
            tag: el.tagName,
            text: el.textContent,
            parent: el.parentElement?.tagName,
            classes: el.className
        })));
        
        // Try to click first Asia element
        try {
            asiaElements[0].click();
            console.log("✅ Clicked Asia element");
        } catch (e) {
            console.log("❌ Failed to click Asia element:", e);
        }
    }
};

// Auto-run after page loads
setTimeout(() => {
    console.log("🚀 Auto-running region filter debug...");
    window.debugRegionFilter();
}, 3000);

console.log("💡 Manual command: window.debugRegionFilter()");
console.log("📊 Check Network tab for any API calls");
console.log("🎯 Watch for console logs starting with 🔍 or 🌏");

// === END OF SCRIPT ===
