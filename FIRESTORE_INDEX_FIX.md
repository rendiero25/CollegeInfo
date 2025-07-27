# 🔍 FIRESTORE INDEX CREATION

## ⚠️ **COMPOSITE INDEX REQUIRED**

Error: "The query requires an index" terjadi karena query notification membutuhkan composite index.

## 🚀 **CARA MENGATASI:**

### **Opsi 1: Otomatis via Error Link (RECOMMENDED)**
1. **Klik link ini dari error console:**
   ```
   https://console.firebase.google.com/v1/r/project/college-info-943a6/firestore/indexes?create_composite=Clhwcm9qZWN0cy9jb2xsZWdlLWluZm8tOTQzYTYvZGF0YWJhc2VzLyhkZWZhdWx0KS9jb2xsZWN0aW9uR3JvdXBzL25vdGlmaWNhdGlvbnMvaW5kZXhlcy9fEAEaCgoGdXNlcklkEAEaDQoJY3JlYXRlZEF0EAIaDAoIX19uYW1lX18QAg
   ```
2. **Klik "Create Index"**
3. **Wait for index creation** (takes 5-15 minutes)

### **Opsi 2: Manual Creation**
1. **Go to Firebase Console**
2. **Firestore Database → Indexes**
3. **Click "Create Index"**
4. **Configure:**
   - Collection ID: `notifications`
   - Fields:
     * `userId` (Ascending)
     * `createdAt` (Descending)

## ✅ **VERIFICATION**
After creating index:
1. **Refresh browser**
2. **Test notifications loading**
3. **Should work without errors**

## 🔧 **ALTERNATIVE: Modify Query**
If index creation fails, modify the notification query to be simpler:

```javascript
// In NotificationService.js, replace complex query with:
const q = query(
  notificationsRef,
  where('userId', '==', userId),
  limit(limitCount)
);
```
