## 🚨 FIREBASE SECURITY RULES UPDATE REQUIRED

### Masalah
Error "Missing or insufficient permissions" terjadi karena Firebase Security Rules belum dikonfigurasi untuk collection `parentchildconnection`.

### Solusi Langkah Demi Langkah

#### 1. Buka Firebase Console
- Pergi ke https://console.firebase.google.com/
- Pilih project "college-info-943a6" atau project Anda
- Klik "Firestore Database" di sidebar kiri
- Klik tab "Rules"

#### 2. Update Security Rules
Ganti semua rules yang ada dengan rules ini:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users collection - can read/write own document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null && resource.data.role == 'student';
    }
    
    // Parent-Child Connection collection
    match /parentchildconnection/{connectionId} {
      // Parents can read/write connections where they are the parent
      allow read, write: if request.auth != null && 
        (resource.data.parentId == request.auth.uid || 
         request.data.parentId == request.auth.uid);
      
      // Students can read/write connections where they are the student
      allow read, write: if request.auth != null && 
        (resource.data.studentId == request.auth.uid ||
         request.data.studentId == request.auth.uid);
      
      // Allow creation if user is either parent or student
      allow create: if request.auth != null && 
        (request.data.parentId == request.auth.uid || 
         request.data.studentId == request.auth.uid);
    }
    
    // Legacy parent_student_connections collection
    match /parent_student_connections/{connectionId} {
      allow read, write: if request.auth != null && 
        (resource.data.parentId == request.auth.uid || 
         resource.data.studentId == request.auth.uid);
    }
    
    // Universities and Scholarships - read access for all authenticated users
    match /universities/{universityId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    match /scholarships/{scholarshipId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // Other collections
    match /college_goals/{goalId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.data.userId == request.auth.uid;
    }
    
    match /notifications/{notificationId} {
      allow read, write: if request.auth != null && 
        (resource.data.userId == request.auth.uid || 
         request.data.userId == request.auth.uid);
      allow create: if request.auth != null;
    }
    
    match /user_activities/{activityId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.data.userId == request.auth.uid;
    }
    
    match /bookmarks/{bookmarkId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.data.userId == request.auth.uid;
    }
    
    match /applications/{applicationId} {
      allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.data.userId == request.auth.uid;
    }
    
    match /metadata/{document=**} {
      allow read: if request.auth != null;
    }
    
    // Admins collection
    match /admins/{adminId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == adminId;
    }
  }
}
```

#### 3. Publish Rules
- Klik tombol "Publish" di Firebase Console
- Tunggu 1-2 menit agar rules ter-propagate ke semua server

#### 4. Test di Browser
- Refresh halaman website
- Buka browser console (F12)
- Paste dan jalankan script ini untuk test:

```javascript
// Test permission script
(async function testPermissions() {
    console.log('🧪 Testing Firebase permissions...');
    
    try {
        const { collection, query, where, getDocs } = await import('firebase/firestore');
        const { db, auth } = await import('./src/firebase/config.js');
        
        const user = auth.currentUser;
        if (!user) {
            console.log('❌ User not authenticated');
            return;
        }
        
        const testQuery = query(
            collection(db, 'parentchildconnection'),
            where('parentId', '==', user.uid)
        );
        
        const snapshot = await getDocs(testQuery);
        console.log('✅ SUCCESS! Permission test passed. Found', snapshot.size, 'documents');
        
    } catch (error) {
        console.log('❌ FAILED! Error:', error.message);
    }
})();
```

### Troubleshooting

#### Jika masih error setelah update rules:
1. **Clear browser cache** (Ctrl+Shift+Delete)
2. **Hard refresh** halaman (Ctrl+F5)
3. **Logout dan login ulang**
4. **Tunggu 5-10 menit** untuk rule propagation

#### Jika tetap tidak bisa:
- Pastikan user sudah authenticated (login)
- Cek di Firebase Console → Authentication → Users bahwa user ada
- Cek di Firebase Console → Firestore → Data bahwa collection `parentchildconnection` ada

### Quick Fix Sementara
Jika urgent dan belum bisa update rules, aplikasi akan fallback ke collection lama (`parent_student_connections`) tapi dengan fungsi terbatas.

---

**Catatan**: Rules di atas sudah include semua collection yang dibutuhkan aplikasi untuk berfungsi dengan baik.
