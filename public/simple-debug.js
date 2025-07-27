// Simple Debug Script untuk Child Connection Issues
// Paste ke browser console saat berada di halaman DashboardParent

console.log('🔍 Simple Debug Script Loaded');

// Helper function to get Firebase instances from React app
function getFirebaseInstances() {
    // Try to get from window or React app context
    if (window.React && window.React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED) {
        const fiber = document.querySelector('#root')._reactInternalFiber || document.querySelector('#root')._reactInternals;
        // ... complex fiber tree traversal would be needed
    }
    
    // Alternative: create simple debugging commands
    return null;
}

// Debug functions that can be copy-pasted into console
function debugConnectionsManual() {
    console.log(`
🔧 MANUAL DEBUG INSTRUCTIONS:

1. Open React DevTools
2. Find DashboardParent component
3. Check hooks state:
   - children (should show array of students)
   - connectedChildren (should show approved connections)

4. Or run this in console after selecting DashboardParent:
   $r.props // See props
   $r.state // See state if class component

5. Check ChildSelector component:
   - students (all available students)
   - connectedStudents (approved connections)

6. Check Console for errors:
   - Look for "checkConnectionStatus" calls
   - Look for "ChildSelector" render logs
   - Check for Firebase permission denied errors

🔍 COMMON ISSUES:
- If connectedChildren is empty but connections exist: check connection status
- If infinite loops: check useEffect dependencies in ChildSelector
- If Firebase errors: check security rules
`);
}

// Simple connection status checker
function checkLocalStorage() {
    console.log('📱 Local Storage Check:');
    const keys = Object.keys(localStorage);
    const firebaseKeys = keys.filter(key => 
        key.includes('firebase') || 
        key.includes('user') || 
        key.includes('auth')
    );
    
    firebaseKeys.forEach(key => {
        console.log(`🔑 ${key}:`, localStorage.getItem(key));
    });
}

// Network requests monitor
function monitorNetworkRequests() {
    console.log('🌐 Starting network monitoring...');
    
    const originalFetch = window.fetch;
    let requestCount = 0;
    
    window.fetch = function(...args) {
        requestCount++;
        console.log(`📡 Request ${requestCount}:`, args[0]);
        
        return originalFetch.apply(this, arguments)
            .then(response => {
                console.log(`✅ Response ${requestCount}:`, response.status, response.statusText);
                return response;
            })
            .catch(error => {
                console.log(`❌ Error ${requestCount}:`, error);
                throw error;
            });
    };
    
    setTimeout(() => {
        window.fetch = originalFetch;
        console.log(`📊 Network monitoring stopped. Total requests: ${requestCount}`);
    }, 30000); // Monitor for 30 seconds
}

// DOM inspection helper
function inspectChildSelector() {
    console.log('🔍 Inspecting ChildSelector DOM...');
    
    const selectors = document.querySelectorAll('select, [role="combobox"], .child-selector');
    console.log(`📊 Found ${selectors.length} selector elements`);
    
    selectors.forEach((selector, index) => {
        console.log(`🎯 Selector ${index + 1}:`, {
            tagName: selector.tagName,
            className: selector.className,
            id: selector.id,
            options: selector.options ? Array.from(selector.options).map(o => ({
                value: o.value,
                text: o.textContent
            })) : 'N/A',
            value: selector.value
        });
    });
}

// Error monitoring
function monitorErrors() {
    console.log('🚨 Starting error monitoring...');
    
    const errors = [];
    
    window.addEventListener('error', (event) => {
        errors.push({
            type: 'JavaScript Error',
            message: event.message,
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
            timestamp: new Date().toISOString()
        });
        console.error('🚨 JavaScript Error:', event);
    });
    
    window.addEventListener('unhandledrejection', (event) => {
        errors.push({
            type: 'Unhandled Promise Rejection',
            reason: event.reason,
            timestamp: new Date().toISOString()
        });
        console.error('🚨 Unhandled Promise Rejection:', event);
    });
    
    // Return function to get collected errors
    window.getCollectedErrors = () => {
        console.log('📊 Collected Errors:', errors);
        return errors;
    };
}

// Performance monitoring
function monitorPerformance() {
    console.log('⚡ Starting performance monitoring...');
    
    const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
            if (entry.entryType === 'measure') {
                console.log(`⏱️ Performance: ${entry.name} took ${entry.duration}ms`);
            }
        }
    });
    
    observer.observe({ entryTypes: ['measure'] });
    
    // Stop monitoring after 1 minute
    setTimeout(() => {
        observer.disconnect();
        console.log('⚡ Performance monitoring stopped');
    }, 60000);
}

// Export functions to window
window.debugConnectionsManual = debugConnectionsManual;
window.checkLocalStorage = checkLocalStorage;
window.monitorNetworkRequests = monitorNetworkRequests;
window.inspectChildSelector = inspectChildSelector;
window.monitorErrors = monitorErrors;
window.monitorPerformance = monitorPerformance;

// Auto-start error monitoring
monitorErrors();

console.log(`
📋 Available Debug Functions:
• debugConnectionsManual() - Show manual debugging steps
• checkLocalStorage() - Check Firebase-related localStorage
• monitorNetworkRequests() - Monitor all network requests for 30s
• inspectChildSelector() - Inspect child selector DOM elements
• monitorErrors() - Already started! Use getCollectedErrors()
• monitorPerformance() - Monitor React performance

💡 Quick Start:
1. debugConnectionsManual() - Start here
2. inspectChildSelector() - Check DOM state
3. monitorNetworkRequests() - Watch for Firebase calls

🔧 For loops: Check console for repeated logs from same component
🔧 For data issues: Use React DevTools to inspect component state
`);
