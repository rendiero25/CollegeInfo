## Test Flow: Sign In with Google - Registration Check

### Scenario 1: User belum pernah register
1. Buka halaman SignIn
2. Klik "Sign in with Google"
3. Pilih akun Google yang belum pernah register di aplikasi
4. **Expected Result**: User akan logout otomatis dan diarahkan ke halaman SignUp dengan pesan:
   - "Please sign up first and choose your profile (Student or Parent) before signing in with Google."
   - Email Google otomatis terisi di form SignUp
   - Info message biru muncul: "Please complete your registration by choosing Student or Parent profile"

### Scenario 2: User sudah pernah register
1. Buka halaman SignIn  
2. Klik "Sign in with Google"
3. Pilih akun Google yang sudah pernah register di aplikasi
4. **Expected Result**: User langsung masuk ke dashboard sesuai role (Student/Parent)

### Flow SignUp dengan Google:
1. Di halaman SignUp, pilih role (Student atau Parent)
2. Klik "Create Account with Google"
3. **Expected Result**: 
   - User document dibuat dengan role yang dipilih
   - Jika email belum verified → redirect ke verify email
   - Jika email sudah verified → redirect ke dashboard

### Key Changes Made:

**SignIn.jsx:**
- Removed `createUserDocumentIfNotExists` function
- Modified `handleGoogleSignIn` to check if user document exists
- If user doesn't exist → sign out and redirect to SignUp
- If user exists → proceed with normal sign in

**SignUp.jsx:**
- Added `useLocation` and `useEffect` to handle messages from SignIn
- Added info message display (blue box)
- Email field auto-populated if coming from Google SignIn

### Testing Commands:
```bash
# Test with a new Google account (never registered)
1. Clear browser data for localhost:5173
2. Go to /signin
3. Click "Sign in with Google"
4. Use new Google account
5. Should redirect to /signup with message

# Test with existing Google account  
1. First register via /signup with Google
2. Go to /signin
3. Click "Sign in with Google" 
4. Use same Google account
5. Should go directly to dashboard
```

### Firebase Security Rules Required:
The previously provided Firebase Security Rules must be applied for this to work properly:
- Universities/scholarships: public read access
- Users: authenticated access only
- User subcollections: user-specific access only
