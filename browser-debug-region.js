// Copy this to browser console for real-time debugging
// Open Dev Tools (F12) → Console tab → Paste this script

console.log("🚀 Debug Region Filter - Ready");

// Check if page is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupDebug);
} else {
    setupDebug();
}

function setupDebug() {
    console.log("📄 Page loaded, setting up debug...");
    
    // Wait for React to render
    setTimeout(() => {
        console.log("🔍 Looking for region dropdown...");
        
        // Find region dropdown
        const regionDropdown = document.querySelector('[data-filter="region"]') || 
                             document.querySelector('div:contains("Region")') ||
                             Array.from(document.querySelectorAll('div')).find(div => 
                                 div.textContent.includes('Region') && div.textContent.includes('Select')
                             );
        
        if (regionDropdown) {
            console.log("✅ Found region dropdown:", regionDropdown);
            
            // Monitor clicks on region dropdown
            regionDropdown.addEventListener('click', () => {
                console.log("👆 Region dropdown clicked");
                
                // Wait for options to appear
                setTimeout(() => {
                    const asiaOption = Array.from(document.querySelectorAll('label, div')).find(el => 
                        el.textContent.includes('Asia')
                    );
                    
                    if (asiaOption) {
                        console.log("🌏 Found Asia option:", asiaOption);
                        console.log("📝 To test: Click Asia checkbox and watch console for filter logs");
                    }
                }, 100);
            });
        } else {
            console.log("❌ Region dropdown not found yet");
            console.log("📍 Available elements:", document.querySelectorAll('[class*="filter"], [class*="dropdown"]'));
        }
        
        // Monitor filter state changes
        const originalConsoleLog = console.log;
        console.log = function(...args) {
            if (args[0] && args[0].includes && args[0].includes('region:')) {
                originalConsoleLog.apply(console, ['🔥 FILTER ACTIVITY DETECTED:', ...args]);
            }
            originalConsoleLog.apply(console, args);
        };
        
    }, 2000);
}

console.log("📋 Instructions:");
console.log("1. Wait for page to load completely");
console.log("2. Click on Region dropdown");
console.log("3. Select Asia checkbox");
console.log("4. Watch console for debug logs");
console.log("5. Check if universities are filtered correctly");
