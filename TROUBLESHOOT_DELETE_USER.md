# Troubleshooting: "Failed to delete user: internal"

## 🚨 Error Analysis
Error "internal" pada Cloud Function biasanya disebabkan oleh:

1. **Cloud Function belum di-deploy**
2. **Admin role tidak ditemukan di Firestore**
3. **Authentication issues**
4. **Function runtime errors**

## 🔍 Step-by-Step Diagnosis

### Step 1: Check Cloud Function Deployment Status
```bash
# Login to Firebase
firebase login

# Set project
firebase use college-info-943a6

# List deployed functions
firebase functions:list

# If no functions listed, deploy:
cd functions
npm install
cd ..
firebase deploy --only functions
```

### Step 2: Verify Admin Role in Firestore
1. Go to [Firebase Console](https://console.firebase.google.com/project/college-info-943a6/firestore)
2. Navigate to `users` collection
3. Find your user document (by UID)
4. Ensure field `role: "admin"` exists

**Fix if missing:**
```javascript
// Run in browser console on your app
const currentUserId = auth.currentUser.uid;
await updateDoc(doc(db, 'users', currentUserId), {
  role: 'admin'
});
console.log('Admin role set successfully');
```

### Step 3: Test Authentication
```javascript
// Run in browser console
console.log('Current user:', auth.currentUser);
console.log('UID:', auth.currentUser?.uid);
console.log('Authenticated:', !!auth.currentUser);
```

### Step 4: Manual Function Test
```javascript
// Test Cloud Function manually in browser console
const deleteUserFunction = httpsCallable(functions, 'deleteUser');
try {
  await deleteUserFunction({ userId: 'test-user-id' });
} catch (error) {
  console.log('Error code:', error.code);
  console.log('Error message:', error.message);
}
```

## ⚡ Quick Fixes

### Fix 1: Deploy Functions (Most Common)
```bash
# Windows
./deploy-functions.bat

# Or manually:
firebase login
firebase use college-info-943a6
cd functions && npm install && cd ..
firebase deploy --only functions
```

### Fix 2: Set Admin Role
```sql
-- In Firestore Console
Collection: users
Document ID: [your-user-uid]
Field: role
Value: "admin"
```

### Fix 3: Check Function Logs
```bash
firebase functions:log --project college-info-943a6
```

### Fix 4: Alternative - Manual Deletion
If Cloud Function continues to fail, use fallback:
1. Delete from Firestore (automatic)
2. Go to Firebase Console > Authentication > Users
3. Find user and delete manually

## 🔧 Manual Deployment Steps

1. **Install Firebase CLI:**
```bash
npm install -g firebase-tools
```

2. **Login & Setup:**
```bash
firebase login
firebase use college-info-943a6
```

3. **Deploy Functions:**
```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

4. **Verify Deployment:**
```bash
firebase functions:list
```

## 📊 Expected Function Output
After successful deployment, you should see:
```
✔ functions[deleteUser(us-central1)]
✔ functions[batchDeleteUsers(us-central1)]
```

## 🎯 Test Deployment
1. Login as admin user
2. Go to ManageUsers
3. Try deleting a test user
4. Should see: "✅ User successfully deleted from both Authentication and Firestore"

## 🆘 If Still Failing
1. Check Firebase Console > Functions for error logs
2. Verify billing is enabled (Cloud Functions require billing)
3. Check IAM permissions
4. Contact Firebase support if persistent issues

## 📞 Emergency Fallback
If all else fails, the app will automatically fallback to:
- Delete from Firestore ✅
- Show manual instruction for Firebase Console ⚠️
