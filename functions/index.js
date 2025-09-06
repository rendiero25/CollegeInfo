const functions = require('firebase-functions');
const admin = require('firebase-admin');

// Initialize Firebase Admin
admin.initializeApp();

/**
 * Cloud Function to delete user from both Firestore and Authentication
 * Requires admin privileges to call
 */
exports.deleteUser = functions.https.onCall(async (data, context) => {
  // Check if request is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated', 
      'The function must be called while authenticated.'
    );
  }

  // Check if user has admin role
  const callerUid = context.auth.uid;
  const callerDoc = await admin.firestore().collection('users').doc(callerUid).get();
  
  if (!callerDoc.exists || callerDoc.data().role !== 'admin') {
    throw new functions.https.HttpsError(
      'permission-denied', 
      'Only admins can delete users.'
    );
  }

  const { userId } = data;

  if (!userId) {
    throw new functions.https.HttpsError(
      'invalid-argument', 
      'User ID is required.'
    );
  }

  try {
    // 1. Delete user from Firebase Authentication
    await admin.auth().deleteUser(userId);
    console.log(`✅ User ${userId} deleted from Authentication`);

    // 2. Delete user document from Firestore
    await admin.firestore().collection('users').doc(userId).delete();
    console.log(`✅ User ${userId} deleted from Firestore`);

    // 3. Create deletion log for audit trail
    await admin.firestore().collection('deletionLogs').add({
      deletedUserId: userId,
      deletedAt: admin.firestore.FieldValue.serverTimestamp(),
      deletedBy: callerUid,
      type: 'complete_user_deletion',
      success: true,
      note: 'User deleted from both Authentication and Firestore'
    });

    return { 
      success: true, 
      message: 'User successfully deleted from both Authentication and Firestore',
      deletedUserId: userId
    };

  } catch (error) {
    console.error('❌ Error deleting user:', error);

    // Log the failed attempt
    await admin.firestore().collection('deletionLogs').add({
      deletedUserId: userId,
      deletedAt: admin.firestore.FieldValue.serverTimestamp(),
      deletedBy: callerUid,
      type: 'failed_user_deletion',
      success: false,
      error: error.message,
      note: 'Failed to delete user'
    });

    throw new functions.https.HttpsError(
      'internal', 
      `Failed to delete user: ${error.message}`
    );
  }
});

/**
 * Cloud Function to batch delete multiple users
 * Useful for cleanup operations
 */
exports.batchDeleteUsers = functions.https.onCall(async (data, context) => {
  // Check authentication and admin role
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication required.');
  }

  const callerUid = context.auth.uid;
  const callerDoc = await admin.firestore().collection('users').doc(callerUid).get();
  
  if (!callerDoc.exists || callerDoc.data().role !== 'admin') {
    throw new functions.https.HttpsError('permission-denied', 'Admin role required.');
  }

  const { userIds } = data;

  if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
    throw new functions.https.HttpsError('invalid-argument', 'Array of user IDs is required.');
  }

  // Limit batch size for safety
  if (userIds.length > 100) {
    throw new functions.https.HttpsError('invalid-argument', 'Cannot delete more than 100 users at once.');
  }

  try {
    // Delete from Authentication (batch operation)
    const authResult = await admin.auth().deleteUsers(userIds);
    
    // Delete from Firestore (batch operation)
    const batch = admin.firestore().batch();
    userIds.forEach(userId => {
      const userRef = admin.firestore().collection('users').doc(userId);
      batch.delete(userRef);
    });
    await batch.commit();

    // Log batch deletion
    await admin.firestore().collection('deletionLogs').add({
      deletedUserIds: userIds,
      deletedAt: admin.firestore.FieldValue.serverTimestamp(),
      deletedBy: callerUid,
      type: 'batch_user_deletion',
      successCount: authResult.successCount,
      failureCount: authResult.failureCount,
      errors: authResult.errors,
      note: `Batch deletion of ${userIds.length} users`
    });

    return {
      success: true,
      successCount: authResult.successCount,
      failureCount: authResult.failureCount,
      errors: authResult.errors
    };

  } catch (error) {
    console.error('❌ Error in batch deletion:', error);
    throw new functions.https.HttpsError('internal', `Batch deletion failed: ${error.message}`);
  }
});
