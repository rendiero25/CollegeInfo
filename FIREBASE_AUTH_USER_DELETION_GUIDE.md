# Firebase Authentication User Deletion Guide

## Problem
When deleting users from ManageUsers component, we can only delete the user document from Firestore collection `users`, but we cannot delete the user from Firebase Authentication using client-side code.

## Why Client-Side Can't Delete Auth Users
- Firebase Authentication only allows users to delete their own account (`deleteUser(auth.currentUser)`)
- To delete other users, you need **admin privileges** which are only available server-side
- This is a security feature to prevent unauthorized user deletions

## Solutions to Delete Users from Firebase Authentication

### Option 1: Firebase Console (Manual - Current Approach)
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `college-info-943a6`
3. Go to **Authentication > Users**
4. Find the user by email/UID
5. Click the **delete** icon (trash) to remove from Authentication

### Option 2: Firebase Admin SDK (Recommended for Production)
Create a backend service or Cloud Function:

```javascript
// Cloud Function or Node.js backend
const admin = require('firebase-admin');

async function deleteUserFromAuth(uid) {
  try {
    await admin.auth().deleteUser(uid);
    console.log('Successfully deleted user from Authentication');
  } catch (error) {
    console.log('Error deleting user:', error);
  }
}
```

### Option 3: Firebase Cloud Functions (Automated)
```javascript
// functions/index.js
const functions = require('firebase-functions');
const admin = require('firebase-admin');

exports.deleteUser = functions.https.onCall(async (data, context) => {
  // Check if user is admin
  if (!context.auth || !context.auth.token.admin) {
    throw new functions.https.HttpsError('permission-denied', 'Only admins can delete users');
  }
  
  const { uid } = data;
  
  try {
    // Delete from Authentication
    await admin.auth().deleteUser(uid);
    
    // Delete from Firestore
    await admin.firestore().collection('users').doc(uid).delete();
    
    return { success: true, message: 'User deleted successfully' };
  } catch (error) {
    throw new functions.https.HttpsError('internal', 'Failed to delete user');
  }
});
```

### Option 4: Batch Deletion Script (For bulk operations)
```javascript
// admin-script.js
const admin = require('firebase-admin');
const serviceAccount = require('./path/to/serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

async function deleteUsersFromAuth(uids) {
  try {
    const result = await admin.auth().deleteUsers(uids);
    console.log(`Successfully deleted ${result.successCount} users`);
    console.log(`Failed to delete ${result.failureCount} users`);
  } catch (error) {
    console.log('Error deleting users:', error);
  }
}
```

## Current Implementation
The ManageUsers component now:
1. ✅ Deletes user document from Firestore collection
2. ⚠️ Shows alert message to manually delete from Firebase Console
3. 📝 Includes comments for future backend implementation

## Security Note
- Never expose admin credentials to client-side code
- Always validate permissions before allowing user deletion
- Consider implementing soft delete (marking as deleted) instead of hard delete
- Keep audit logs of user deletions

## Next Steps for Full Implementation
1. Set up Firebase Cloud Functions
2. Create admin deletion endpoint
3. Add proper admin role validation
4. Implement automated Auth user deletion
5. Add audit logging for compliance
