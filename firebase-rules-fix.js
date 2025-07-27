/**
 * Firebase Security Rules Fix
 * Copy these rules to Firebase Console > Firestore > Rules
 */

const FIRESTORE_RULES = `
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - allow users to read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Admins collection - allow authenticated users to read (needed for role checking)
    match /admins/{adminId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == adminId;
    }
    
    // Universities - public read, admin write
    match /universities/{universityId} {
      allow read: if true;
      allow write: if request.auth != null && 
        exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    
    // Scholarships - public read, admin write  
    match /scholarships/{scholarshipId} {
      allow read: if true;
      allow write: if request.auth != null && 
        exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    
    // Notifications - users can read/write their own notifications
    match /notifications/{notificationId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
    
    // Parent-Student Connections
    match /parent_student_connections/{connectionId} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == resource.data.parentId || 
         request.auth.uid == resource.data.studentId);
      allow create: if request.auth != null;
    }
    
    // Application submissions
    match /application_submissions/{applicationId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
    
    // User bookmarks
    match /user_bookmarks/{userId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == userId;
    }
    
    // Activity logs
    match /activity_logs/{logId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
    
    // Default: deny all other access
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
`;

console.log('🔧 Firebase Security Rules for Copy/Paste:');
console.log('');
console.log('1. Go to Firebase Console > Firestore Database > Rules');
console.log('2. Replace all existing rules with the rules below:');
console.log('3. Click "Publish" to apply the rules');
console.log('');
console.log('==================== COPY FROM HERE ====================');
console.log(FIRESTORE_RULES);
console.log('==================== COPY TO HERE ====================');
console.log('');
console.log('🎯 These rules will fix the "Permission denied" error');

// Make available in browser console
window.copyFirestoreRules = () => {
    navigator.clipboard.writeText(FIRESTORE_RULES)
        .then(() => console.log('✅ Firestore rules copied to clipboard!'))
        .catch(() => console.log('⚠️ Please copy the rules manually from above'));
};

console.log('💡 Run copyFirestoreRules() to copy rules to clipboard');
