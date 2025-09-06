/**
 * Debug script untuk test admin role dan Cloud Functions
 * Jalankan di browser console untuk debugging
 */

// Test 1: Check current user authentication
console.log("=== AUTH DEBUG ===");
console.log("Current user:", auth.currentUser);
console.log("UID:", auth.currentUser?.uid);
console.log("Email:", auth.currentUser?.email);

// Test 2: Check admin role in Firestore
async function checkAdminRole() {
  console.log("=== ADMIN ROLE DEBUG ===");
  
  if (!auth.currentUser) {
    console.log("❌ No user logged in");
    return false;
  }
  
  try {
    const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      console.log("✅ User data found:", userData);
      console.log("Role:", userData.role);
      console.log("Is Admin:", userData.role === 'admin');
      return userData.role === 'admin';
    } else {
      console.log("❌ User document not found in Firestore");
      return false;
    }
  } catch (error) {
    console.error("❌ Error checking admin role:", error);
    return false;
  }
}

// Test 3: Test Cloud Function availability
async function testCloudFunction() {
  console.log("=== CLOUD FUNCTION DEBUG ===");
  
  try {
    const deleteUserFunction = httpsCallable(functions, 'deleteUser');
    console.log("✅ Cloud Function reference created");
    
    // Try to call with dummy data to see if function exists
    try {
      await deleteUserFunction({ userId: 'test-id' });
    } catch (err) {
      console.log("Function response (expected error):", err.code, err.message);
      
      if (err.code === 'functions/not-found') {
        console.log("❌ Cloud Function not deployed");
        return false;
      } else if (err.code === 'functions/unauthenticated') {
        console.log("⚠️ Function exists but authentication required");
        return true;
      } else if (err.code === 'functions/permission-denied') {
        console.log("⚠️ Function exists but permission denied");
        return true;
      } else if (err.code === 'functions/invalid-argument') {
        console.log("✅ Function exists and responding");
        return true;
      } else {
        console.log("⚠️ Function exists but internal error");
        return true;
      }
    }
  } catch (error) {
    console.error("❌ Error testing Cloud Function:", error);
    return false;
  }
}

// Run all tests
async function runDebugTests() {
  console.log("🔍 Starting debug tests...");
  
  const isAdmin = await checkAdminRole();
  const functionExists = await testCloudFunction();
  
  console.log("=== SUMMARY ===");
  console.log("✅ Authenticated:", !!auth.currentUser);
  console.log("✅ Admin Role:", isAdmin);
  console.log("✅ Function Available:", functionExists);
  
  if (!auth.currentUser) {
    console.log("📝 Action: Please login first");
  } else if (!isAdmin) {
    console.log("📝 Action: Set admin role in Firestore users collection");
  } else if (!functionExists) {
    console.log("📝 Action: Deploy Cloud Functions");
  } else {
    console.log("✅ All checks passed - deletion should work");
  }
}

// Export functions untuk dijalankan manual
window.debugDeleteUser = {
  checkAdminRole,
  testCloudFunction,
  runDebugTests
};

console.log("🔧 Debug functions loaded. Run: debugDeleteUser.runDebugTests()");
