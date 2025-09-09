// 🚨 EMERGENCY FIREBASE RESET SCRIPT
// Copy-paste kode ini ke browser console jika terjadi Target ID conflicts

console.log('🚨 STARTING EMERGENCY FIREBASE RESET...');

// 1. Clear localStorage
console.log('🧹 Clearing localStorage...');
const keysToRemove = [];
for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.includes('firebase') || key.includes('firestore')) {
        keysToRemove.push(key);
    }
}
keysToRemove.forEach(key => localStorage.removeItem(key));

// 2. Clear sessionStorage
console.log('🧹 Clearing sessionStorage...');
sessionStorage.clear();

// 3. Clear IndexedDB (best effort)
console.log('🧹 Clearing IndexedDB...');
if ('indexedDB' in window) {
    const databases = ['firestore/[DEFAULT]', 'firestore', 'firebase-heartbeat'];
    databases.forEach(dbName => {
        try {
            indexedDB.deleteDatabase(dbName);
            console.log(`✅ Deleted IndexedDB: ${dbName}`);
        } catch (error) {
            console.log(`⚠️ Could not delete IndexedDB ${dbName}:`, error.message);
        }
    });
}

// 4. Clear any Firebase caches
console.log('🧹 Clearing Firebase caches...');
if (window.firebase) {
    try {
        // Try to clear Firestore cache if available
        if (window.firebase.db) {
            console.log('Attempting to disable and re-enable Firestore...');
        }
    } catch (error) {
        console.log('Cache clear attempt:', error.message);
    }
}

console.log('✅ EMERGENCY RESET COMPLETED!');
console.log('🔄 Please refresh the page (F5) to continue...');

// Auto-refresh after 2 seconds
setTimeout(() => {
    console.log('🔄 Auto-refreshing page...');
    window.location.reload();
}, 2000);
