## 🚀 DEPLOY OPTIONS: Manual vs Otomatis

### ❌ **Current Status: MANUAL**
Cloud Functions harus di-deploy manual setiap kali ada perubahan.

### ✅ **SOLUSI 1: Auto-Deploy Script (RECOMMENDED)**

#### Windows (Double-click to run):
```bash
.\auto-deploy-functions.bat
```

#### Linux/Mac:
```bash
chmod +x auto-deploy-functions.sh
./auto-deploy-functions.sh
```

**Script ini akan otomatis:**
- ✅ Install Firebase CLI jika belum ada
- ✅ Login ke Firebase
- ✅ Set project yang benar
- ✅ Install dependencies
- ✅ Deploy functions
- ✅ Verify deployment

### ✅ **SOLUSI 2: GitHub Actions (CI/CD)**

**Auto-deploy ketika push ke GitHub:**
1. File `.github/workflows/deploy-functions.yml` sudah dibuat
2. Set up Firebase token di GitHub Secrets
3. Setiap push ke main branch = auto-deploy

**Setup GitHub Actions:**
1. Get Firebase token:
```bash
firebase login:ci
```
2. Copy token ke GitHub repo > Settings > Secrets
3. Add secret: `FIREBASE_TOKEN`
4. Push changes = auto-deploy! 🎉

### ✅ **SOLUSI 3: Manual (Traditional)**

#### Step 1: Login ke Firebase
```bash
firebase login
```
- Browser akan terbuka
- Login dengan Google account yang punya akses ke project `college-info-943a6`

#### Step 2: Set Project
```bash
firebase use college-info-943a6
```

#### Step 3: Deploy Functions
```bash
firebase deploy --only functions
```

#### Step 4: Test
- Refresh aplikasi
- Try delete user lagi
- Seharusnya berhasil sekarang

### Alternative: Manual Deployment via Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com/project/college-info-943a6/functions)
2. Click "Get Started" if functions not initialized
3. Follow the setup wizard

### If Firebase CLI Issues:

#### Install/Update Firebase CLI:
```bash
npm install -g firebase-tools@latest
```

#### Force Login:
```bash
firebase logout
firebase login --reauth
```

### Expected Result After Deployment:
```
✔ functions[deleteUser(us-central1)]
✔ functions[batchDeleteUsers(us-central1)]
Deploy complete!
```

### Verify Deployment:
```bash
firebase functions:list
```

Should show:
- deleteUser
- batchDeleteUsers

### Admin Role Check:
Pastikan user Anda memiliki role "admin" di Firestore:
1. Go to Firestore Console
2. Collection: `users`
3. Document: `[your-uid]`
4. Field: `role` = `"admin"`

### Ready to Test:
After deployment, delete user function akan:
- ✅ Delete dari Authentication
- ✅ Delete dari Firestore
- ✅ Create audit log
- ✅ Update UI real-time

No more manual Firebase Console work! 🎉
