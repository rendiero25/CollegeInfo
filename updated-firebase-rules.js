import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { collection, getDocs, query, limit } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCy5wQEQ6x_OgiSyLfSWOHp6j0TexATwQc",
  authDomain: "college-info-943a6.firebaseapp.com",
  projectId: "college-info-943a6",
  storageBucket: "college-info-943a6.firebasestorage.app",
  messagingSenderId: "629472257006",
  appId: "1:629472257006:web:a11bd364976f23520e24ff",
  measurementId: "G-ZNZNMYZGB3",
};

console.log('=== UPDATED FIREBASE SECURITY RULES FOR ADMIN ACCESS ===');

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkAdminAccess() {
  console.log('\n🔍 Testing admin access requirements...');
  
  console.log('\n📋 UPDATED FIREBASE SECURITY RULES:');
  console.log('==========================================');
  console.log(`
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Public read access for universities and scholarships
    match /universities/{document} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /scholarships/{document} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // User data - only accessible by the user themselves
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      // Admin can read all users for management
      allow read: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
      
      // Subcollections (bookmark, applicationStatus, etc.)
      match /{subcollection=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
        // Admin can read all user subcollections
        allow read: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
      }
    }
    
    // Activity logs - authenticated users only
    match /activity_logs/{document} {
      allow read, write: if request.auth != null;
      // Admin can read all activity logs
      allow read: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    
    // Admin collection
    match /admins/{document} {
      allow read, write: if request.auth != null && request.auth.uid == resource.id;
    }
    
    // Metadata collections - admin only
    match /metadata/{document} {
      allow read, write: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    
    // Countries, requirements, majors metadata - admin can manage, public can read
    match /countries/{document} {
      allow read: if true;
      allow write: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    
    match /requirements/{document} {
      allow read: if true;
      allow write: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    
    match /majors/{document} {
      allow read: if true;
      allow write: if request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    
    // Notifications collection
    match /notifications/{document} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow write: if request.auth != null; // Anyone can create notifications
    }
    
    // Parent-student connections
    match /parent_student_connections/{document} {
      allow read, write: if request.auth != null && (
        request.auth.uid == resource.data.parentId || 
        request.auth.uid == resource.data.studentId
      );
    }
  }
}
`);
  console.log('==========================================');
  console.log('🚀 Steps to apply:');
  console.log('1. Go to Firebase Console');
  console.log('2. Select your project: college-info-943a6');
  console.log('3. Go to Firestore Database');
  console.log('4. Click on "Rules" tab');
  console.log('5. Replace existing rules with the above rules');
  console.log('6. Click "Publish"');
  
  console.log('\n🔧 Key changes for admin access:');
  console.log('- Admin can read all users and their subcollections');
  console.log('- Admin can read all activity logs');
  console.log('- Added metadata collections access for admin');
  console.log('- Added notifications collection');
  console.log('- Added parent-student connections collection');
}

checkAdminAccess().catch(console.error);
