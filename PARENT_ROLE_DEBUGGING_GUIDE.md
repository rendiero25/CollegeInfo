# 🔧 PARENT ROLE DEBUGGING GUIDE

## 📋 **MASALAH**
User dengan role "parent" di database Firestore masuk ke DashboardStudent alih-alih DashboardParent setelah login.

## 🔍 **DEBUGGING STEPS**

### **Step 1: Verify User Role in Database**
1. **Login dengan user yang bermasalah**
2. **Buka browser console** (F12 → Console)
3. **Jalankan command:**
   ```javascript
   debugAuthState()
   ```
4. **Periksa output:**
   - User logged in? ✅
   - Firestore role: `parent` ✅
   - Current page: `/dashboard-student` ❌ (ini masalahnya!)

### **Step 2: Quick Fix - Force Redirect**
Jika role sudah benar di database tapi masih di student dashboard:
```javascript
forceRedirectToParentDashboard()
```

### **Step 3: Comprehensive Fix**
Untuk fix yang lebih menyeluruh:
```javascript
fixParentRoleIssue()
```

Script ini akan:
- ✅ Check user authentication state
- ✅ Verify role di database
- ✅ Force redirect jika perlu
- ✅ Update role jika salah
- ✅ Create user document jika tidak ada

### **Step 4: Verify All Parent Users**
Untuk melihat semua parent users di system:
```javascript
listParentUsers()
```

## 🚨 **COMMON ISSUES & SOLUTIONS**

### **Issue 1: Role Correct but Wrong Dashboard**
**Symptoms:** Role = "parent" tapi di `/dashboard-student`
**Solution:** 
```javascript
fixParentRoleIssue() // Auto-detects and redirects
```

### **Issue 2: Role Missing or Wrong**
**Symptoms:** Role = "student" atau undefined
**Solution:**
```javascript
fixParentRoleIssue() // Updates role to parent
```

### **Issue 3: User Document Missing**
**Symptoms:** "User document not found"
**Solution:**
```javascript
fixParentRoleIssue() // Creates new parent document
```

### **Issue 4: Authentication Race Condition**
**Symptoms:** Intermittent redirects, sometimes works
**Solution:**
1. Logout completely
2. Clear browser cache/cookies
3. Login again
4. If still fails, run `fixParentRoleIssue()`

## 📋 **VERIFICATION CHECKLIST**

After running fixes, verify:

✅ **Authentication:**
- [ ] User logged in successfully
- [ ] Email verified: `true`
- [ ] UID exists in Firestore

✅ **Database:**
- [ ] User document exists in `users` collection
- [ ] Role field = `"parent"`
- [ ] Status field = `"active"`

✅ **Routing:**
- [ ] URL = `/dashboard-parent`
- [ ] Page title = "Parent Dashboard"
- [ ] Parent-specific UI visible

✅ **Functionality:**
- [ ] Child selector loads
- [ ] Parent profile editable
- [ ] Share functionality works

## 🔧 **BROWSER CONSOLE COMMANDS**

```javascript
// Quick status check
debugAuthState()

// Main fix function
fixParentRoleIssue()

// Force redirect (if role is correct)
forceRedirectToParentDashboard()

// List all parent users
listParentUsers()
```

## ⚡ **ONE-CLICK FIX**

For most cases, this single command will fix everything:
```javascript
fixParentRoleIssue()
```

## 📞 **IF STILL NOT WORKING**

1. **Check browser console logs** for errors during authentication
2. **Verify Firebase Security Rules** allow parent role access
3. **Check AuthContext.jsx logs** for role detection issues
4. **Verify SignIn.jsx redirect logic** handles parent role correctly

---

## 🎯 **SUCCESS INDICATORS**

✅ Console shows: `"✅ Role is already 'parent' in database"`
✅ URL changes to: `/dashboard-parent`
✅ Page shows: "Parent Dashboard" header
✅ Child selector appears with connected children
✅ No more redirects to student dashboard

**🎉 If you see all of the above, the issue is FIXED!**
